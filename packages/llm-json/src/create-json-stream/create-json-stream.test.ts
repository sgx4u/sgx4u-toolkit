import { describe, expect, it } from "vitest";
import { parsePartialJson } from "../index.js";
import { createJsonStream } from "../stream.js";
import type { StandardSchemaV1 } from "../stream.js";

async function collect<Value>(source: AsyncIterable<Value>): Promise<Value[]> {
    const values: Value[] = [];
    for await (const value of source) values.push(value);
    return values;
}

function textStream(
    chunks: readonly (string | Uint8Array)[],
): ReadableStream<string | Uint8Array> {
    return new ReadableStream({
        start(controller) {
            for (const chunk of chunks) controller.enqueue(chunk);
            controller.close();
        },
    });
}

describe("createJsonStream", () => {
    it("yields the complete value when text follows it, wherever the chunks split", async () => {
        const cases: [string[], unknown][] = [
            [['{"a":1} junk'], { a: 1 }],
            [['{"a":1}', " junk"], { a: 1 }],
            [['{"a":', "1} ju", "nk"], { a: 1 }],
            [['{"a":1} {"b":2}'], { a: 1 }],
            [["[1,2] ]"], [1, 2]],
            [['{"a":1}}'], { a: 1 }],
            [['"s" t'], "s"],
            [["12 x"], 12],
        ];
        for (const [chunks, value] of cases) {
            const updates = await collect(
                createJsonStream().read(textStream(chunks)),
            );
            expect(updates.at(-1)).toEqual({ value, complete: true });
        }
    });

    it("validates the value once when text follows it", async () => {
        const schema: StandardSchemaV1<unknown, { a: number }> = {
            "~standard": {
                version: 1,
                vendor: "example",
                validate: (value) => ({ value: value as { a: number } }),
            },
        };
        for (const chunks of [['{"a":1} junk'], ['{"a":1}', " junk"]]) {
            await expect(
                collect(createJsonStream({ schema }).read(textStream(chunks))),
            ).resolves.toEqual([
                { value: { a: 1 }, complete: true, issues: [] },
            ]);
        }
    });

    it("cancels the source once text follows the complete value", async () => {
        let cancelled = false;
        const source = new ReadableStream<string>({
            start(controller) {
                controller.enqueue('{"a":1} junk');
            },
            cancel() {
                cancelled = true;
            },
        });
        await collect(createJsonStream().read(source));
        expect(cancelled).toBe(true);
    });

    it("still ends without a value when the text is malformed inside the value", async () => {
        await expect(
            collect(createJsonStream().read(textStream(["12x"]))),
        ).resolves.toEqual([]);
    });

    it("does not repeat an update after a chunk that only names a key", async () => {
        const updates = await collect(
            createJsonStream().read(
                textStream(['{"a":1,"b', '":', "[1,", "2]}"]),
            ),
        );
        expect(updates).toEqual([
            { value: { a: 1 }, complete: false },
            { value: { a: 1, b: [1] }, complete: false },
            { value: { a: 1, b: [1, 2] }, complete: true },
        ]);
        const nested = await collect(
            createJsonStream().read(textStream(['{"a":{', '"b":', "1}}"])),
        );
        expect(nested.map((update) => update.value)).toEqual([
            { a: {} },
            { a: { b: 1 } },
        ]);
    });

    it("emits a value only when it grows and drops a pending number", async () => {
        const updates = await collect(
            createJsonStream().read(textStream(['{"a": 1', "2", "}"])),
        );
        expect(updates.map((update) => update.value)).toEqual([{}, { a: 12 }]);
        expect(updates.at(-1)?.complete).toBe(true);
        expect(parsePartialJson('{"a": 12}')?.value).toEqual({ a: 12 });
    });

    it("matches one-shot parsing when the text is split", async () => {
        const text = '{"name":"Ada","tags":["a","b"]}';
        const chunks = [text.slice(0, 4), text.slice(4, 9), text.slice(9)];
        const updates = await collect(
            createJsonStream().read(textStream(chunks)),
        );
        expect(updates.at(-1)).toEqual({
            value: JSON.parse(text),
            complete: true,
        });
    });

    it("decodes a UTF-8 sequence split across chunks", async () => {
        const bytes = new TextEncoder().encode('{"face":"😀"}');
        const updates = await collect(
            createJsonStream().read(
                textStream([bytes.slice(0, 12), bytes.slice(12)]),
            ),
        );
        expect(updates.at(-1)?.value).toEqual({ face: "😀" });
    });

    it("yields after every chunk when emit is every-chunk", async () => {
        const changes = await collect(
            createJsonStream().read(textStream(["{", " ", "}"])),
        );
        const everyChunk = await collect(
            createJsonStream({ emit: "every-chunk" }).read(
                textStream(["{", " ", "}"]),
            ),
        );
        expect(changes).toHaveLength(2);
        expect(everyChunk.length).toBeGreaterThan(changes.length);
        expect(everyChunk.at(-1)?.complete).toBe(true);
    });

    it("puts schema issues on the last update", async () => {
        const failing: StandardSchemaV1<unknown, { a: number }> = {
            "~standard": {
                version: 1,
                vendor: "example",
                validate() {
                    return { issues: [{ message: "no", path: ["a"] }] };
                },
            },
        };
        const updates = await collect(
            createJsonStream({ schema: failing }).read(textStream(['{"a":1}'])),
        );
        expect(updates.at(-1)?.issues).toEqual([
            { message: "no", path: ["a"] },
        ]);
    });

    it("yields one validated complete update for a one-chunk value with a schema", async () => {
        const failing: StandardSchemaV1<unknown, { a: number }> = {
            "~standard": {
                version: 1,
                vendor: "example",
                validate() {
                    return { issues: [{ message: "no" }] };
                },
            },
        };
        const doubling: StandardSchemaV1<unknown, { a: number }> = {
            "~standard": {
                version: 1,
                vendor: "example",
                validate(value) {
                    const a = (value as { a: number }).a;
                    return { value: { a: a * 2 } };
                },
            },
        };

        const failed = await collect(
            createJsonStream({ schema: failing }).read(textStream(['{"a":1}'])),
        );
        expect(failed).toEqual([
            { value: { a: 1 }, complete: true, issues: [{ message: "no" }] },
        ]);

        const transformed = await collect(
            createJsonStream({ schema: doubling, emit: "every-chunk" }).read(
                textStream(['{"a":1}', " "]),
            ),
        );
        expect(transformed).toEqual([
            { value: { a: 2 }, complete: true, issues: [] },
        ]);
    });

    it("still yields partial updates before the held complete one", async () => {
        const passing: StandardSchemaV1<unknown, { a: number }> = {
            "~standard": {
                version: 1,
                vendor: "example",
                validate(value) {
                    return { value: value as { a: number } };
                },
            },
        };
        const updates = await collect(
            createJsonStream({ schema: passing }).read(
                textStream(['{"a":', "1}"]),
            ),
        );
        expect(updates).toEqual([
            { value: {}, complete: false },
            { value: { a: 1 }, complete: true, issues: [] },
        ]);
    });

    it("releases the reader when iteration stops early", async () => {
        let cancelled = false;
        const source = new ReadableStream<string>({
            pull(controller) {
                controller.enqueue('{"a":');
            },
            cancel() {
                cancelled = true;
            },
        });
        const iterator = createJsonStream()
            .read(source)
            [Symbol.asyncIterator]();
        await iterator.next();
        await iterator.return?.();
        expect(cancelled).toBe(true);
        const reader = source.getReader();
        await reader.cancel();
    });

    it("reads an async iterable of strings", async () => {
        async function* chunks() {
            yield '{"a":';
            yield "1}";
        }
        const updates = await collect(createJsonStream().read(chunks()));
        expect(updates.at(-1)).toEqual({ value: { a: 1 }, complete: true });
    });

    it("surfaces a read failure instead of ending the iteration", async () => {
        const source = {
            getReader() {
                return {
                    async read(): Promise<{ done: boolean; value?: string }> {
                        throw new Error("broken stream");
                    },
                    async cancel() {
                        return undefined;
                    },
                    releaseLock() {
                        return undefined;
                    },
                };
            },
        };
        await expect(
            collect(createJsonStream().read(source as ReadableStream<string>)),
        ).rejects.toThrow("broken stream");
    });

    it("flushes a UTF-8 sequence cut off at the end into the open string", async () => {
        const bytes = new TextEncoder().encode('["ab€');
        const updates = await collect(
            createJsonStream().read(textStream([bytes.slice(0, -1)])),
        );
        expect(updates.at(-1)).toEqual({
            value: ["ab\uFFFD"],
            complete: false,
        });
    });

    it("skips an empty chunk without yielding a change", async () => {
        const updates = await collect(
            createJsonStream().read(textStream(["[1", "", "]"])),
        );
        expect(updates).toEqual([
            { value: [], complete: false },
            { value: [1], complete: true },
        ]);
    });

    it("stops when the flushed bytes break a finished value", async () => {
        const bytes = new Uint8Array([0x31, 0x20, 0xe2]);
        const updates = await collect(
            createJsonStream().read(textStream([bytes])),
        );
        expect(updates).toEqual([{ value: 1, complete: true }]);
    });

    it("ignores leftover UTF-8 once a complete value has already stopped the read", async () => {
        // "1 2" plus a cut-off UTF-8 byte. The 2 stops the read; flush must not run.
        const bytes = new Uint8Array([0x31, 0x20, 0x32, 0xe2]);
        const updates = await collect(
            createJsonStream().read(textStream([bytes])),
        );
        expect(updates).toEqual([{ value: 1, complete: true }]);
    });

    it("ends the stream when flushed leftover bytes break an unfinished object", async () => {
        const prefix = new TextEncoder().encode('{"a":1,');
        const bytes = Uint8Array.from([...prefix, 0xe2]);
        const updates = await collect(
            createJsonStream().read(textStream([bytes])),
        );
        expect(updates).toEqual([{ value: { a: 1 }, complete: false }]);
    });

    it("yields nothing when the stream holds only whitespace or bad JSON", async () => {
        await expect(
            collect(createJsonStream().read(textStream([" ", "\n"]))),
        ).resolves.toEqual([]);
        await expect(
            collect(createJsonStream().read(textStream(["{", "x"]))),
        ).resolves.toEqual([{ value: {}, complete: false }]);
    });

    it("throws when emit or the source is invalid", () => {
        expect(() => createJsonStream({ emit: "always" as "changes" })).toThrow(
            TypeError,
        );
        expect(() =>
            createJsonStream().read(null as unknown as ReadableStream<string>),
        ).toThrow(TypeError);
    });
});
