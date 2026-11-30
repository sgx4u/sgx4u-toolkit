import { describe, expect, it } from "vitest";
import { redact } from "../index.js";
import type { RedactionDetectorType } from "../index.js";
import {
    createRedactionStream,
    createRestorationStream,
} from "../stream/index.js";
import type { CreateRedactionStreamArgumentsType } from "../stream/index.js";

const join = (...parts: string[]): string => parts.join("");

/** Writes `chunks` through a new redaction stream and joins the output. */
async function redactChunks(
    chunks: readonly string[],
    options: CreateRedactionStreamArgumentsType = {},
): Promise<{ text: string; outputChunks: string[]; vault: unknown }> {
    const { stream, vault } = createRedactionStream(options);
    const outputChunks: string[] = [];
    const reading = (async () => {
        for await (const chunk of stream.readable) outputChunks.push(chunk);
    })();

    const writer = stream.writable.getWriter();
    for (const chunk of chunks) await writer.write(chunk);
    await writer.close();
    await reading;
    return { text: outputChunks.join(""), outputChunks, vault };
}

function splitEvery(text: string, size: number): string[] {
    const chunks: string[] = [];
    for (let index = 0; index < text.length; index += size) {
        chunks.push(text.slice(index, index + size));
    }
    return chunks;
}

const sample =
    "Mail jane@example.com, call +44 20 7946 0958 or (202) 555-0143, card 4111 1111 1111 1111, PAN ABCPD1234F, IP 192.0.2.1.";

describe("createRedactionStream", () => {
    it.each([1, 2, 3, 7, 50, 1000])(
        "matches redact for chunks of %i characters",
        async (size) => {
            const expected = redact({ text: sample });
            const result = await redactChunks(splitEvery(sample, size));
            expect(result.text).toBe(expected.text);
            expect(result.vault).toEqual(expected.vault);
        },
    );

    it("catches a PEM block split across many chunks", async () => {
        const block = [
            join("-----", "BEGIN PRIVATE KEY-----"),
            "A".repeat(2000),
            join("-----", "END PRIVATE KEY-----"),
        ].join("\n");
        const text = `before ${block} after`;
        const result = await redactChunks(splitEvery(text, 64));
        expect(result.text).toBe("before <PRIVATE_KEY_1> after");
    });

    it("catches a long JWT split across many chunks", async () => {
        const token = [
            join("ey", "JhbGciOiJIUzI1NiJ9"),
            join("ey", "J", "a".repeat(1000)),
            "b".repeat(43),
        ].join(".");
        const result = await redactChunks(
            splitEvery(`token ${token} end`, 100),
        );
        expect(result.text).toBe("token <JWT_1> end");
    });

    it.each([
        ["URL-safe Base64 with no ey", "ab-cd_EF".repeat(1000)],
        ["ey headers too short for their dot", "eyJhbGciOi.".repeat(800)],
        [
            "ey followed by a character no header has",
            "eyJhbGciOiJIUzI1NiJ9-x".repeat(400),
        ],
    ])(
        "does not hold back a long run of JWT characters with %s",
        async (_label, run) => {
            const text = `start ${run} end`;
            const result = await redactChunks(splitEvery(text, 100));
            // With only the fixed hold-back, every chunk after the first
            // few writes something.
            expect(result.outputChunks.length).toBeGreaterThan(
                text.length / 100 - 10,
            );
            expect(result.text).toBe(redact({ text }).text);
        },
    );

    it("holds a JWT whose header ends exactly at a chunk boundary", async () => {
        const token = [
            join("ey", "JhbGciOiJIUzI1NiJ9"),
            join("ey", "JzdWIiOiIxMjM0NTY3ODkwIn0"),
            "c".repeat(43),
        ].join(".");
        const text = `token ${token} end`;
        const cutAt = text.indexOf(".");
        const result = await redactChunks([
            text.slice(0, cutAt),
            text.slice(cutAt, cutAt + 1),
            text.slice(cutAt + 1),
        ]);
        expect(result.text).toBe("token <JWT_1> end");
    });

    it("matches redact for a long chain of overlapping PEM headers", async () => {
        const text = `${join("-----", "BEGIN PRIVATE KEY-----\n").repeat(300)}tail`;
        const result = await redactChunks(splitEvery(text, 64));
        const expected = redact({ text });
        expect(result.text).toBe(expected.text);
        expect(result.vault).toEqual(expected.vault);
    });

    it("writes text out before the end when nothing is pending", async () => {
        const text = `${"word ".repeat(200)}jane@example.com`;
        const result = await redactChunks(splitEvery(text, 100));
        expect(result.outputChunks.length).toBeGreaterThan(1);
        expect(result.text).toBe(redact({ text }).text);
    });

    it("writes nothing for an empty input", async () => {
        const result = await redactChunks([]);
        expect(result.outputChunks).toEqual([]);
        expect(result.text).toBe("");
    });

    it("masks across chunks", async () => {
        const result = await redactChunks(splitEvery(sample, 5), {
            style: "mask",
        });
        expect(result.text).toBe(redact({ text: sample, style: "mask" }).text);
    });

    it("copies a passed vault and fills the copy", async () => {
        const first = redact({ text: "jane@example.com" });
        const snapshot = structuredClone(first.vault);
        const result = await redactChunks(
            ["john@exam", "ple.com jane@example.com"],
            { vault: first.vault },
        );
        expect(result.text).toBe("<EMAIL_ADDRESS_2> <EMAIL_ADDRESS_1>");
        expect(first.vault).toEqual(snapshot);
    });

    it("keeps a placeholder clear of text it has already received", async () => {
        const result = await redactChunks([
            "<EMAIL_ADDRESS_1> ",
            "jane@example.com",
        ]);
        expect(result.text).toBe("<EMAIL_ADDRESS_1> <EMAIL_ADDRESS_2>");
    });

    it("uses holdBack for a custom detector", async () => {
        const detector: RedactionDetectorType = {
            entityType: "CODE",
            find: (text) => {
                const index = text.indexOf("SECRETCODE");
                return index === -1 ? [] : [{ start: index, end: index + 10 }];
            },
        };
        const result = await redactChunks(["xx SECRET", "CODE yy"], {
            detectors: [detector],
            holdBack: 9,
        });
        expect(result.text).toBe("xx <CODE_1> yy");
        const tooShort = await redactChunks(["xx SECRET", "CODE yy"], {
            detectors: [detector],
            holdBack: 2,
        });
        expect(tooShort.text).toBe("xx SECRETCODE yy");
    });

    it("holds back 256 characters for a custom detector without maximumLength", async () => {
        const detector: RedactionDetectorType = {
            entityType: "LONG",
            find: (text) => {
                const index = text.indexOf("<<");
                const end = text.indexOf(">>", index);
                return index === -1 || end === -1
                    ? []
                    : [{ start: index, end: end + 2 }];
            },
        };
        const value = `<<${"x".repeat(250)}>>`;
        const result = await redactChunks(splitEvery(`a ${value} b`, 10), {
            detectors: [detector],
        });
        expect(result.text).toBe("a <LONG_1> b");
    });

    it("names the stream functions in their errors", async () => {
        expect(() => createRedactionStream({ holdBack: -1 })).toThrow(
            "createRedactionStream holdBack must be a non-negative integer. Received -1.",
        );
        expect(() => createRestorationStream(null as never)).toThrow(
            "createRestorationStream requires an object. Received null.",
        );
        const { stream } = createRedactionStream();
        const writer = stream.writable.getWriter();
        const reading = stream.readable.getReader().read();
        await expect(writer.write([1, 2, 3] as never)).rejects.toThrow(
            "createRedactionStream chunk must be a string. Received an array of length 3.",
        );
        await expect(reading).rejects.toThrow(TypeError);
    });

    it("rejects a non-string chunk", async () => {
        const { stream } = createRedactionStream();
        const writer = stream.writable.getWriter();
        const reading = stream.readable.getReader().read();
        await expect(writer.write(1 as never)).rejects.toThrow(TypeError);
        await expect(reading).rejects.toThrow(TypeError);
    });

    it("throws for bad options", () => {
        expect(() => createRedactionStream({ holdBack: -1 })).toThrow(
            RangeError,
        );
        expect(() => createRedactionStream({ holdBack: 1.5 })).toThrow(
            RangeError,
        );
        expect(() => createRedactionStream({ style: "hash" as never })).toThrow(
            RangeError,
        );
        expect(() => createRedactionStream({ vault: {} as never })).toThrow(
            TypeError,
        );
    });
});
