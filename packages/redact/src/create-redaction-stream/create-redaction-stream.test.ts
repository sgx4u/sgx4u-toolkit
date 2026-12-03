import { describe, expect, it } from "vitest";
import { redact, restore } from "../index.js";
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

    it("holds overlapping matches that start together and cross the hold-back cut", async () => {
        const value = "abcdefghij";
        const longMatch: RedactionDetectorType = {
            entityType: "LONG",
            find: (text) => {
                const index = text.indexOf(value);
                return index === -1 ? [] : [{ start: index, end: index + 10 }];
            },
            maximumLength: 10,
        };
        const shortMatch: RedactionDetectorType = {
            entityType: "SHORT",
            find: (text) => {
                const index = text.indexOf(value);
                return index === -1 ? [] : [{ start: index, end: index + 6 }];
            },
            maximumLength: 10,
        };
        const result = await redactChunks([value, " and more"], {
            detectors: [longMatch, shortMatch],
            holdBack: 8,
        });
        expect(result.text).toBe("<LONG_1> and more");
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
            'createRedactionStream: expected "holdBack" to be a non-negative integer, but received -1.',
        );
        expect(() => createRestorationStream(null as never)).toThrow(
            'createRestorationStream: expected "argumentsObject" to be an object, but received null.',
        );
        expect(() => createRedactionStream([] as never)).toThrow(
            'createRedactionStream: expected "argumentsObject" to be an object, but received an array of length 0.',
        );
        expect(() => createRestorationStream([] as never)).toThrow(
            'createRestorationStream: expected "argumentsObject" to be an object, but received an array of length 0.',
        );
        const { stream } = createRedactionStream();
        const writer = stream.writable.getWriter();
        const reading = stream.readable.getReader().read();
        await expect(writer.write([1, 2, 3] as never)).rejects.toThrow(
            'createRedactionStream: expected "chunk" to be a string, but received an array of length 3.',
        );
        await expect(reading).rejects.toThrow(TypeError);
    });

    it("keeps a placeholder clear of a lookalike received long before", async () => {
        const text = `<EMAIL_ADDRESS_1> ${"filler ".repeat(2000)}jane@example.com`;
        const result = await redactChunks(splitEvery(text, 50));
        expect(result.text.endsWith("<EMAIL_ADDRESS_2>")).toBe(true);
        expect(result.text).toBe(redact({ text }).text);
    });

    it("stays collision-safe with a formatter whose placeholders share no start", async () => {
        const formatPlaceholder = (entityType: string, index: number): string =>
            `${String(index)}-${entityType}`;
        const text = `1-EMAIL_ADDRESS ${"filler ".repeat(500)}jane@example.com`;
        const result = await redactChunks(splitEvery(text, 50), {
            formatPlaceholder,
        });
        expect(result.text).toBe(redact({ text, formatPlaceholder }).text);
        expect(result.text.endsWith("2-EMAIL_ADDRESS")).toBe(true);
    });

    it("still redacts when the formatter's first placeholders are not strings", async () => {
        let calls = 0;
        const formatPlaceholder = (entityType: string, index: number) => {
            calls += 1;
            if (calls <= 2) return 1 as never;
            return `<${entityType}_${String(index)}>`;
        };
        const result = await redactChunks(["Mail jane@example.com"], {
            detectors: ["email"],
            formatPlaceholder,
        });
        expect(result.text).toBe("Mail <EMAIL_ADDRESS_1>");
    });

    it("still redacts when the formatter throws while the stream measures stems", async () => {
        let calls = 0;
        const formatPlaceholder = (entityType: string, index: number) => {
            calls += 1;
            if (calls <= 1) throw new Error("probe");
            return `<${entityType}_${String(index)}>`;
        };
        const result = await redactChunks(["Mail jane@example.com"], {
            detectors: ["email"],
            formatPlaceholder,
        });
        expect(result.text).toBe("Mail <EMAIL_ADDRESS_1>");
    });

    describe("maximumHeldLength", () => {
        const header = join("-----", "BEGIN PRIVATE KEY-----\n");

        it("writes out a held chain once it passes the cap and redacts every match found", async () => {
            const text = `${header.repeat(200)}tail`;
            const result = await redactChunks(splitEvery(text, 64), {
                maximumHeldLength: 1000,
            });
            expect(result.outputChunks.length).toBeGreaterThan(3);
            const { vault } = result as unknown as {
                vault: Parameters<typeof restore>[0]["vault"];
            };
            expect(restore({ text: result.text, vault })).toBe(text);
            expect(result.text.split("BEGIN").length).toBeLessThan(10);
        });

        it("never holds more than the cap", async () => {
            // Masks keep the length, so characters read match characters
            // written.
            const { stream } = createRedactionStream({
                maximumHeldLength: 500,
                style: "mask",
            });
            const writer = stream.writable.getWriter();
            const reader = stream.readable.getReader();
            let written = 0;
            let read = 0;
            const reading = (async () => {
                for (;;) {
                    const { done, value } = await reader.read();
                    if (done) return;
                    read += value.length;
                }
            })();
            for (let index = 0; index < 100; index += 1) {
                await writer.write(header);
                written += header.length;
                await new Promise((resolve) => setTimeout(resolve, 0));
                expect(written - read).toBeLessThanOrEqual(500 + header.length);
            }
            await writer.close();
            await reading;
        });

        it("moves the cut past a whole match that crosses it", async () => {
            const detector: RedactionDetectorType = {
                entityType: "LONG",
                find: (text) => {
                    const start = text.indexOf("<<");
                    const end = text.indexOf(">>", start);
                    return start === -1 || end === -1
                        ? []
                        : [{ start, end: end + 2 }];
                },
            };
            const result = await redactChunks([`a <<${"x".repeat(60)}>> b`], {
                detectors: [detector],
                holdBack: 200,
                maximumHeldLength: 40,
            });
            expect(result.text).toBe("a <LONG_1> b");
        });

        it("matches redact for ordinary text under the default cap", async () => {
            const text = sample.repeat(400);
            const result = await redactChunks(splitEvery(text, 37));
            expect(result.text).toBe(redact({ text }).text);
        });

        it("rejects a cap that is not a non-negative integer", () => {
            expect(() =>
                createRedactionStream({ maximumHeldLength: -1 }),
            ).toThrow(
                'createRedactionStream: expected "maximumHeldLength" to be a non-negative integer, but received -1.',
            );
            expect(() =>
                createRedactionStream({ maximumHeldLength: 1.5 }),
            ).toThrow(RangeError);
        });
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
