import { describe, expect, it } from "vitest";
import {
    createLlmJson,
    extractJson,
    parseLlmJson,
    parsePartialJson,
    repairJson,
} from "../index.js";
import { createJsonStream, parseNdjsonStream } from "../stream.js";

async function collect<Value>(source: AsyncIterable<Value>): Promise<Value[]> {
    const values: Value[] = [];
    for await (const value of source) values.push(value);
    return values;
}

describe("strict JSON edges", () => {
    it("parses strings, escapes, and numbers the way JSON.parse does", () => {
        const text =
            '{"s":"\\"\\\\\\/\\b\\f\\n\\r\\t\\u0041","n":[0,10,1.5,1e2,1E+2,-0]}';
        expect(parsePartialJson(text)?.value).toEqual(JSON.parse(text));
        expect(parsePartialJson('""')).toEqual({ value: "", complete: true });
        expect(parsePartialJson('"hi')).toEqual({
            value: "hi",
            complete: false,
            truncatedAt: "",
        });
        expect(parsePartialJson("false")).toEqual({
            value: false,
            complete: true,
        });
        expect(parsePartialJson("[]")).toEqual({ value: [], complete: true });
        expect(parsePartialJson("{}")).toEqual({ value: {}, complete: true });
        expect(parsePartialJson("\t[\r1\n]\t")).toEqual({
            value: [1],
            complete: true,
        });
    });

    it("rejects numbers and strings that are not strict JSON", () => {
        expect(parsePartialJson("01")).toBeUndefined();
        expect(parsePartialJson("-01")).toBeUndefined();
        expect(parsePartialJson("1e+")).toBeUndefined();
        expect(parsePartialJson("1e-")).toBeUndefined();
        expect(parsePartialJson('"\\q"')).toBeUndefined();
        expect(parsePartialJson('"\\u12"')).toBeUndefined();
        expect(parsePartialJson('"\\uZZZZ"')).toBeUndefined();
        expect(parsePartialJson('"line\n"')).toBeUndefined();
        expect(parsePartialJson("[1,]")).toBeUndefined();
        expect(parsePartialJson('{"a":1,}')).toBeUndefined();
        expect(parsePartialJson('{"a"}')).toBeUndefined();
        expect(parsePartialJson('{"a":}')).toBeUndefined();
        expect(parsePartialJson("{,}")).toBeUndefined();
        expect(parsePartialJson("[,]")).toBeUndefined();
        expect(parsePartialJson("1 2")).toBeUndefined();
        expect(parsePartialJson("[truee]")).toBeUndefined();
        expect(parsePartialJson('"hi\\')).toEqual({
            value: "hi",
            complete: false,
            truncatedAt: "",
        });
    });

    it("keeps a partial string inside an array and escapes pointer keys", () => {
        expect(parsePartialJson('["hel')).toEqual({
            value: ["hel"],
            complete: false,
            truncatedAt: "/0",
        });
        expect(parsePartialJson('{"a~b":')).toEqual({
            value: {},
            complete: false,
            truncatedAt: "/a~0b",
        });
        expect(parsePartialJson('{"n":[1,')).toEqual({
            value: { n: [1] },
            complete: false,
            truncatedAt: "/n/1",
        });
    });

    it("points at the open child, not the next sibling, inside nested arrays", () => {
        const pointerOf = (text: string) => parsePartialJson(text)?.truncatedAt;
        expect(pointerOf("[[1],[2,")).toBe("/1/1");
        expect(pointerOf("[[1],[")).toBe("/1/0");
        expect(pointerOf('[{"a":1},{"b":')).toBe("/1/b");
        expect(pointerOf("[[[1],[2]],[[3],")).toBe("/1/1");
        expect(pointerOf('{"x":[[1],[2,')).toBe("/x/1/1");
        expect(pointerOf('[["a","b')).toBe("/0/1");
        // The next sibling is still the answer when no child is open.
        expect(pointerOf("[[1],")).toBe("/1");
        expect(pointerOf("[1,2,3,")).toBe("/3");
    });

    it("keeps a short unicode escape from swallowing the closing quote", () => {
        expect(repairJson('{"a": "\\u12"}')).toBe('{"a":""}');
        expect(repairJson('{"a": "\\u"}')).toBe('{"a":""}');
        expect(repairJson('{"a": "\\u12"')).toBe('{"a":""}');
        expect(repairJson("{'a': 'x\\u1'}")).toBe('{"a":"x"}');
        expect(repairJson('{"a": "\\u1\\n"}')).toBe('{"a":"\\n"}');
        expect(repairJson('{"a": "\\u12\\u0041"}')).toBe('{"a":"A"}');
        expect(repairJson('{"\\u1": 2}')).toBe('{"":2}');
        expect(repairJson('["\\u12", 1]')).toBe('["",1]');
    });

    it("returns undefined when nesting passes maximumDepth", () => {
        expect(
            parsePartialJson("[[[1]]]", { maximumDepth: 2 }),
        ).toBeUndefined();
        expect(parsePartialJson("[[1]]", { maximumDepth: 2 })).toEqual({
            value: [[1]],
            complete: true,
        });
    });

    it("describes a bad option in the thrown message", () => {
        expect(() =>
            parsePartialJson("[]", { maximumDepth: 1n as unknown as number }),
        ).toThrow(TypeError);
        expect(() =>
            parsePartialJson("[]", {
                maximumDepth: Symbol("depth") as unknown as number,
            }),
        ).toThrow(TypeError);
        expect(() =>
            parsePartialJson("[]", {
                truncatedNumber: (() => undefined) as unknown as "drop",
            }),
        ).toThrow(TypeError);
        expect(() => parsePartialJson("[]", null as unknown as object)).toThrow(
            TypeError,
        );
        expect(() =>
            parsePartialJson("[]", { maximumDepth: Number.POSITIVE_INFINITY }),
        ).toThrow(RangeError);
    });
});

describe("repair and extract edges", () => {
    it("repairs comments, escapes, and unquoted keys", () => {
        expect(repairJson("{// note\na: 1}")).toBe('{"a":1}');
        expect(repairJson("{/* unterminated")).toBe("{}");
        expect(repairJson("{'a': '\\\"b\\n'}")).toBe('{"a":"\\"b\\n"}');
        expect(JSON.parse(repairJson('{"a":"\\q"}') ?? "")).toEqual({ a: "q" });
        expect(JSON.parse(repairJson('{"a":"\\u12X"}') ?? "")).toEqual({
            a: "X",
        });
        expect(repairJson("[hello, true]")).toBeUndefined();
        expect(repairJson('{"a": hello}')).toBeUndefined();
        expect(repairJson("{_a: 1, $b: 2}")).toBe('{"_a":1,"$b":2}');
        expect(repairJson("[1, 2,]")).toBe("[1,2]");
        expect(repairJson('{"a":1,}')).toBe('{"a":1}');
        expect(repairJson("[-Infinity, 1.5e2, 0.5]")).toBe("[null,150,0.5]");
        expect(repairJson("Sure {a: 1} thanks")).toBe('{"a":1}');
    });

    it("prefers a json fence and skips a fence in another language", () => {
        expect(
            extractJson('```\n{"skip":1}\n```\n```JSON\n{"use":2}\n```'),
        ).toBe('{"use":2}');
        expect(extractJson('```js\nconst x = 1\n```\n{"a":1}')).toBe('{"a":1}');
        expect(extractJson("```json\nnot json\n```\n[1]")).toBe("[1]");
    });

    it("returns undefined for a repair that cannot make a value", () => {
        expect(repairJson("/")).toBeUndefined();
        expect(repairJson("[1,,2]")).toBeUndefined();
    });
});

describe("parseLlmJson edges", () => {
    it("returns undefined when the value is deeper than maximumDepth", async () => {
        await expect(
            parseLlmJson({ text: "[[[1]]]", maximumDepth: 2 }),
        ).resolves.toBeUndefined();
    });

    it("throws when schema is not a Standard Schema", async () => {
        await expect(
            parseLlmJson({ text: "{}", schema: { "~standard": {} } as never }),
        ).rejects.toThrow(TypeError);
        await expect(
            parseLlmJson({ text: "{}", schema: "nope" as never }),
        ).rejects.toThrow(TypeError);
    });
});

describe("stream edges", () => {
    it("keeps earlier snapshots stable while a nested value grows", async () => {
        const updates = await collect(
            createJsonStream().read(
                new ReadableStream({
                    start(controller) {
                        controller.enqueue('{"a":1,"b":[');
                        controller.enqueue('"h');
                        controller.enqueue('i",2]}');
                        controller.close();
                    },
                }),
            ),
        );
        expect(updates[0]?.value).toEqual({ a: 1, b: [] });
        expect(updates.at(-1)?.value).toEqual({ a: 1, b: ["hi", 2] });
        expect(updates[0]?.value).toEqual({ a: 1, b: [] });
    });

    it("throws when a chunk is not text or bytes", async () => {
        const source = new ReadableStream<string>({
            start(controller) {
                controller.enqueue(1 as unknown as string);
            },
        });
        await expect(collect(createJsonStream().read(source))).rejects.toThrow(
            TypeError,
        );
    });

    it("rejects a source that is not iterable", () => {
        expect(() =>
            createJsonStream().read({} as unknown as ReadableStream<string>),
        ).toThrow(TypeError);
        expect(() => createJsonStream(null as unknown as object)).toThrow(
            TypeError,
        );
    });

    it("emits a root number only after the stream ends", async () => {
        async function* chunks() {
            yield "1";
            yield "2";
        }
        const updates = await collect(createJsonStream().read(chunks()));
        expect(updates).toEqual([{ value: 12, complete: true }]);
    });

    it("reports a successful schema on the last update", async () => {
        const schema = {
            "~standard": {
                version: 1 as const,
                vendor: "example",
                validate(value: unknown) {
                    return { value: { wrapped: value } };
                },
            },
        };
        const updates = await collect(
            createJsonStream({ schema }).read(
                new ReadableStream({
                    start(controller) {
                        controller.enqueue("[1]");
                        controller.close();
                    },
                }),
            ),
        );
        expect(updates.at(-1)).toEqual({
            value: { wrapped: [1] },
            complete: true,
            issues: [],
        });
    });

    it("stops when the document is deeper than maximumDepth", async () => {
        const updates = await collect(
            createJsonStream({ maximumDepth: 1 }).read(
                new ReadableStream({
                    start(controller) {
                        controller.enqueue("[[1]]");
                        controller.close();
                    },
                }),
            ),
        );
        expect(updates).toEqual([]);
    });
});

describe("more parser paths", () => {
    it("parses exponent and fraction forms", () => {
        expect(parsePartialJson("0e1")).toEqual({ value: 0, complete: true });
        expect(parsePartialJson("0E+1")).toEqual({ value: 0, complete: true });
        expect(parsePartialJson("1.50")).toEqual({
            value: 1.5,
            complete: true,
        });
        expect(parsePartialJson("1.5E2")).toEqual({
            value: 150,
            complete: true,
        });
        expect(parsePartialJson("1e10")).toEqual({
            value: 1e10,
            complete: true,
        });
        expect(parsePartialJson("[10, -4]")).toEqual({
            value: [10, -4],
            complete: true,
        });
    });

    it("rejects a broken number or literal where a delimiter shows it ended", () => {
        expect(parsePartialJson("[1.]")).toBeUndefined();
        expect(parsePartialJson("[1e]")).toBeUndefined();
        expect(parsePartialJson("[1e+]")).toBeUndefined();
        expect(parsePartialJson("[1ex]")).toBeUndefined();
        expect(parsePartialJson("1x")).toBeUndefined();
        expect(parsePartialJson("-a")).toBeUndefined();
        expect(parsePartialJson("truee")).toBeUndefined();
        expect(parsePartialJson("[1.5x]")).toBeUndefined();
        expect(parsePartialJson("[1e1x]")).toBeUndefined();
    });

    it("repairs a block comment, a dangling slash, and a literal cut off at the end", () => {
        expect(repairJson("{/**/a: 1}")).toBe('{"a":1}');
        expect(repairJson("{/}")).toBeUndefined();
        expect(repairJson("[hello")).toBeUndefined();
        expect(repairJson("[tru")).toBe("[]");
        expect(repairJson('{"a": Non')).toBe("{}");
        expect(repairJson("[1, -Inf")).toBe("[1]");
        expect(repairJson("{true")).toBe("{}");
        expect(repairJson('```json\r\n{"a":1}\r\n```')).toBe('{"a":1}');
    });

    it("uses creation defaults when a call omits them", async () => {
        const parser = createLlmJson();
        await expect(parser.parseLlmJson({ text: '{"a":1}' })).resolves.toEqual(
            {
                value: { a: 1 },
                complete: true,
                issues: [],
            },
        );
        await expect(
            parser.parseLlmJson({
                text: "[[[1]]]",
                repair: false,
                maximumDepth: 8,
            }),
        ).resolves.toEqual({
            value: [[[1]]],
            complete: true,
            issues: [],
        });
    });
});

describe("NDJSON edges", () => {
    it("accepts a carriage return split from the line feed", async () => {
        async function* chunks() {
            yield '{"a":1}\r';
            yield "\n[2]\n";
        }
        const items = await collect(parseNdjsonStream({ source: chunks() }));
        expect(items.map((item) => item.value)).toEqual([{ a: 1 }, [2]]);
    });

    it("does not emit twice when a later chunk does not change the open line", async () => {
        async function* chunks() {
            yield '{"a":';
            yield " ";
            yield "1}\n";
        }
        const items = await collect(parseNdjsonStream({ source: chunks() }));
        expect(items.at(-1)).toMatchObject({
            value: { a: 1 },
            complete: true,
            line: 1,
        });
    });

    it("decodes bytes and skips a blank line", async () => {
        const bytes = new TextEncoder().encode('{"a":1}\n\n[2]\n');
        const items = await collect(
            parseNdjsonStream({
                source: new ReadableStream({
                    start(controller) {
                        controller.enqueue(bytes);
                        controller.close();
                    },
                }),
            }),
        );
        expect(items.map((item) => item.value)).toEqual([{ a: 1 }, [2]]);
        expect(items.map((item) => item.line)).toEqual([1, 3]);
    });
});

describe("reachable gaps in strict and repair scans", () => {
    it("rejects a comment, a mismatched bracket, and a colon in the wrong place", () => {
        expect(parsePartialJson("[1]//x")).toBeUndefined();
        expect(parsePartialJson("{//x}")).toBeUndefined();
        expect(parsePartialJson("[//1]")).toBeUndefined();
        expect(parsePartialJson("{]")).toBeUndefined();
        expect(parsePartialJson("[}")).toBeUndefined();
        expect(parsePartialJson("]")).toBeUndefined();
        expect(parsePartialJson("}")).toBeUndefined();
        expect(parsePartialJson("[1:2]")).toBeUndefined();
        expect(parsePartialJson(":1")).toBeUndefined();
        expect(parsePartialJson(",")).toBeUndefined();
    });

    it("rejects a second value in a container without a comma", () => {
        expect(parsePartialJson('["a" "b"]')).toBeUndefined();
        expect(parsePartialJson("[true false]")).toBeUndefined();
        expect(parsePartialJson('{"a" "b":1}')).toBeUndefined();
        expect(parsePartialJson("{true:1}")).toBeUndefined();
    });

    it("rejects a number that continues with a non-digit after a dot or exponent sign", () => {
        expect(parsePartialJson("1.e2")).toBeUndefined();
        expect(parsePartialJson("[1.x]")).toBeUndefined();
        expect(parsePartialJson("[1e+x]")).toBeUndefined();
    });

    it("parses a lowercase unicode escape, including in a key", () => {
        expect(parsePartialJson('"\\u00ab"')).toEqual({
            value: "\u00ab",
            complete: true,
        });
        expect(parsePartialJson('{"\\u0041":1}')).toEqual({
            value: { A: 1 },
            complete: true,
        });
        expect(parsePartialJson('{"\\u0041":')).toEqual({
            value: {},
            complete: false,
            truncatedAt: "/A",
        });
    });

    it("repairs a missing comma before a string or a later property", () => {
        expect(repairJson('[1 "two"]')).toBe('[1,"two"]');
        expect(repairJson('{"a":1 "b":2}')).toBe('{"a":1,"b":2}');
    });
});

describe("options objects", () => {
    it("rejects an array in place of the options object", () => {
        expect(() => parsePartialJson("[]", [] as unknown as object)).toThrow(
            'parsePartialJson: expected "options" to be an object, but received an array of length 0.',
        );
        expect(() => createLlmJson([] as unknown as object)).toThrow(
            'createLlmJson: expected "options" to be an object, but received an array of length 0.',
        );
        expect(() => createJsonStream([] as unknown as object)).toThrow(
            'createJsonStream: expected "options" to be an object, but received an array of length 0.',
        );
        expect(() => parseNdjsonStream([] as never)).toThrow(
            'parseNdjsonStream: expected "options" to be an object, but received an array of length 0.',
        );
    });

    it("rejects an array passed to parseLlmJson", async () => {
        await expect(parseLlmJson([] as never)).rejects.toThrow(
            'parseLlmJson: expected "options" to be an object, but received an array of length 0.',
        );
    });
});
