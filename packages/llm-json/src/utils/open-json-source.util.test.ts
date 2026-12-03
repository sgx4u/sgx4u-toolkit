import { describe, expect, it } from "vitest";
import {
    openJsonSource,
    type JsonReadableStream,
} from "./open-json-source.util.js";

/** A reader double that records lock calls and can fail on cancel. */
function fakeStream(options: { cancelFails: boolean }): {
    stream: JsonReadableStream;
    calls: string[];
} {
    const calls: string[] = [];
    const stream: JsonReadableStream = {
        getReader() {
            return {
                async read() {
                    calls.push("read");
                    return { done: false, value: "x" };
                },
                async cancel() {
                    calls.push("cancel");
                    if (options.cancelFails) throw new Error("cancel failed");
                },
                releaseLock() {
                    calls.push("releaseLock");
                },
            };
        },
    };
    return { stream, calls };
}

describe("openJsonSource", () => {
    it("ends without reading again once the reader was released", async () => {
        const { stream, calls } = fakeStream({ cancelFails: false });
        const iterator = openJsonSource(stream, "createJsonStream", "source");

        await expect(iterator.next()).resolves.toEqual({
            done: false,
            value: "x",
        });
        await iterator.return?.();

        await expect(iterator.next()).resolves.toEqual({
            done: true,
            value: undefined,
        });
        expect(calls).toEqual(["read", "cancel", "releaseLock"]);
    });

    it("releases the lock even when cancel rejects", async () => {
        const { stream, calls } = fakeStream({ cancelFails: true });
        const iterator = openJsonSource(stream, "createJsonStream", "source");

        await expect(iterator.return?.()).rejects.toThrow("cancel failed");
        expect(calls).toEqual(["cancel", "releaseLock"]);
    });

    it("releases a real ReadableStream so a new reader can lock it", async () => {
        const source = new ReadableStream<string>({
            pull(controller) {
                controller.enqueue("x");
            },
        });
        const iterator = openJsonSource(source, "createJsonStream", "source");

        await iterator.next();
        expect(source.locked).toBe(true);
        await iterator.return?.();

        expect(source.locked).toBe(false);
    });
});
