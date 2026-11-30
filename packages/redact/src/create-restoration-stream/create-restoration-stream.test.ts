import { describe, expect, it } from "vitest";
import { redact, restore } from "../index.js";
import type { RedactionVaultType } from "../index.js";
import { createRestorationStream } from "../stream/index.js";

async function restoreChunks(
    chunks: readonly string[],
    vault: RedactionVaultType,
): Promise<string[]> {
    const stream = createRestorationStream({ vault });
    const output: string[] = [];
    const reading = (async () => {
        for await (const chunk of stream.readable) output.push(chunk);
    })();
    const writer = stream.writable.getWriter();
    for (const chunk of chunks) await writer.write(chunk);
    await writer.close();
    await reading;
    return output;
}

describe("createRestorationStream", () => {
    const { vault } = redact({ text: "jane@example.com ABCPD1234F" });
    const reply =
        "Sent to <EMAIL_ADDRESS_1> for <IN_PAN_1>, not <EMAIL_ADDRESS_7>.";

    it.each([1, 2, 5, 13, 100])(
        "matches restore for chunks of %i characters",
        async (size) => {
            const chunks: string[] = [];
            for (let index = 0; index < reply.length; index += size) {
                chunks.push(reply.slice(index, index + size));
            }
            expect((await restoreChunks(chunks, vault)).join("")).toBe(
                restore({ text: reply, vault }),
            );
        },
    );

    it("holds back only a tail that could start a placeholder", async () => {
        expect(
            await restoreChunks(["Hello <EMA", "IL_ADDRESS_1>!"], vault),
        ).toEqual(["Hello ", "jane@example.com!"]);
    });

    it("writes a tail that turns out not to be a placeholder", async () => {
        expect((await restoreChunks(["a <EMA", "x"], vault)).join("")).toBe(
            "a <EMAx",
        );
    });

    it("passes text through with an empty vault", async () => {
        const empty = {
            originalValuesByPlaceholder: {},
            lastIndexByEntityType: {},
        };
        expect(await restoreChunks(["<EMAIL_", "ADDRESS_1>"], empty)).toEqual([
            "<EMAIL_",
            "ADDRESS_1>",
        ]);
    });

    it("restores placeholders the vault gains after the stream starts", async () => {
        const growing: RedactionVaultType = {
            originalValuesByPlaceholder: {},
            lastIndexByEntityType: {},
        };
        const stream = createRestorationStream({ vault: growing });
        const writer = stream.writable.getWriter();
        const reader = stream.readable.getReader();
        const firstRead = reader.read();
        await writer.write("<A_1> ");
        expect((await firstRead).value).toBe("<A_1> ");
        growing.originalValuesByPlaceholder["<A_1>"] = "value";
        growing.lastIndexByEntityType.A = 1;
        const secondRead = reader.read();
        await writer.write("<A_1>");
        void writer.close();
        expect((await secondRead).value).toBe("value");
    });

    it("rejects a non-string chunk and a bad vault", async () => {
        const stream = createRestorationStream({ vault });
        const writer = stream.writable.getWriter();
        const reading = stream.readable.getReader().read();
        await expect(writer.write({} as never)).rejects.toThrow(TypeError);
        await expect(reading).rejects.toThrow(TypeError);
        expect(() => createRestorationStream({ vault: null as never })).toThrow(
            TypeError,
        );
    });
});
