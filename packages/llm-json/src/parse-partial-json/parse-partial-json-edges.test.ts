import { describe, expect, it } from "vitest";
import {
    createLLMJSON,
    extractJSON,
    parseLLMJSON,
    parsePartialJSON,
    repairJSON,
} from "../index.js";
import { createJSONStream, parseNDJSONStream } from "../stream.js";

async function collect<Value>(source: AsyncIterable<Value>): Promise<Value[]> {
    const values: Value[] = [];
    for await (const value of source) values.push(value);
    return values;
}

describe("strict JSON edges", () => {
    it("parses strings, escapes, and numbers the way JSON.parse does", () => {
        const text =
            '{"s":"\\"\\\\\\/\\b\\f\\n\\r\\t\\u0041","n":[0,10,1.5,1e2,1E+2,-0]}';
        expect(parsePartialJSON(text)?.value).toEqual(JSON.parse(text));
        expect(parsePartialJSON('""')).toEqual({ value: "", complete: true });
        expect(parsePartialJSON('"hi')).toEqual({
            value: "hi",
            complete: false,
            truncatedAt: "",
        });
        expect(parsePartialJSON("false")).toEqual({
            value: false,
            complete: true,
        });
        expect(parsePartialJSON("[]")).toEqual({ value: [], complete: true });
        expect(parsePartialJSON("{}")).toEqual({ value: {}, complete: true });
        expect(parsePartialJSON("\t[\r1\n]\t")).toEqual({
            value: [1],
            complete: true,
        });
    });

    it("rejects numbers and strings that are not strict JSON", () => {
        expect(parsePartialJSON("01")).toBeUndefined();
        expect(parsePartialJSON("-01")).toBeUndefined();
        expect(parsePartialJSON("1e+")).toBeUndefined();
        expect(parsePartialJSON("1e-")).toBeUndefined();
        expect(parsePartialJSON('"\\q"')).toBeUndefined();
        expect(parsePartialJSON('"\\u12"')).toBeUndefined();
        expect(parsePartialJSON('"\\uZZZZ"')).toBeUndefined();
        expect(parsePartialJSON('"line\n"')).toBeUndefined();
        expect(parsePartialJSON("[1,]")).toBeUndefined();
        expect(parsePartialJSON('{"a":1,}')).toBeUndefined();
        expect(parsePartialJSON('{"a"}')).toBeUndefined();
        expect(parsePartialJSON('{"a":}')).toBeUndefined();
        expect(parsePartialJSON("{,}")).toBeUndefined();
        expect(parsePartialJSON("[,]")).toBeUndefined();
        expect(parsePartialJSON("1 2")).toBeUndefined();
        expect(parsePartialJSON("[truee]")).toBeUndefined();
        expect(parsePartialJSON('"hi\\')).toEqual({
            value: "hi",
            complete: false,
            truncatedAt: "",
        });
    });

    it("keeps a partial string inside an array and escapes pointer keys", () => {
        expect(parsePartialJSON('["hel')).toEqual({
            value: ["hel"],
            complete: false,
            truncatedAt: "/0",
        });
        expect(parsePartialJSON('{"a~b":')).toEqual({
            value: {},
            complete: false,
            truncatedAt: "/a~0b",
        });
        expect(parsePartialJSON('{"n":[1,')).toEqual({
            value: { n: [1] },
            complete: false,
            truncatedAt: "/n/1",
        });
    });

    it("points at the open child, not the next sibling, inside nested arrays", () => {
        const pointerOf = (text: string) => parsePartialJSON(text)?.truncatedAt;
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
        expect(repairJSON('{"a": "\\u12"}')).toBe('{"a":""}');
        expect(repairJSON('{"a": "\\u"}')).toBe('{"a":""}');
        expect(repairJSON('{"a": "\\u12"')).toBe('{"a":""}');
        expect(repairJSON("{'a': 'x\\u1'}")).toBe('{"a":"x"}');
        expect(repairJSON('{"a": "\\u1\\n"}')).toBe('{"a":"\\n"}');
        expect(repairJSON('{"a": "\\u12\\u0041"}')).toBe('{"a":"A"}');
        expect(repairJSON('{"\\u1": 2}')).toBe('{"":2}');
        expect(repairJSON('["\\u12", 1]')).toBe('["",1]');
    });

    it("returns undefined when nesting passes maximumDepth", () => {
        expect(
            parsePartialJSON("[[[1]]]", { maximumDepth: 2 }),
        ).toBeUndefined();
        expect(parsePartialJSON("[[1]]", { maximumDepth: 2 })).toEqual({
            value: [[1]],
            complete: true,
        });
    });

    it("describes a bad option in the thrown message", () => {
        expect(() =>
            parsePartialJSON("[]", { maximumDepth: 1n as unknown as number }),
        ).toThrow(TypeError);
        expect(() =>
            parsePartialJSON("[]", {
                maximumDepth: Symbol("depth") as unknown as number,
            }),
        ).toThrow(TypeError);
        expect(() =>
            parsePartialJSON("[]", {
                truncatedNumber: (() => undefined) as unknown as "drop",
            }),
        ).toThrow(TypeError);
        expect(() => parsePartialJSON("[]", null as unknown as object)).toThrow(
            TypeError,
        );
        expect(() =>
            parsePartialJSON("[]", { maximumDepth: Number.POSITIVE_INFINITY }),
        ).toThrow(RangeError);
    });
});

describe("repair and extract edges", () => {
    it("repairs comments, escapes, and unquoted keys", () => {
        expect(repairJSON("{// note\na: 1}")).toBe('{"a":1}');
        expect(repairJSON("{/* unterminated")).toBe("{}");
        expect(repairJSON("{'a': '\\\"b\\n'}")).toBe('{"a":"\\"b\\n"}');
        expect(JSON.parse(repairJSON('{"a":"\\q"}') ?? "")).toEqual({ a: "q" });
        expect(JSON.parse(repairJSON('{"a":"\\u12X"}') ?? "")).toEqual({
            a: "X",
        });
        expect(repairJSON("[hello, true]")).toBeUndefined();
        expect(repairJSON('{"a": hello}')).toBeUndefined();
        expect(repairJSON("{_a: 1, $b: 2}")).toBe('{"_a":1,"$b":2}');
        expect(repairJSON("[1, 2,]")).toBe("[1,2]");
        expect(repairJSON('{"a":1,}')).toBe('{"a":1}');
        expect(repairJSON("[-Infinity, 1.5e2, 0.5]")).toBe("[null,150,0.5]");
        expect(repairJSON("Sure {a: 1} thanks")).toBe('{"a":1}');
    });

    it("prefers a json fence and skips a fence in another language", () => {
        expect(
            extractJSON('```\n{"skip":1}\n```\n```JSON\n{"use":2}\n```'),
        ).toBe('{"use":2}');
        expect(extractJSON('```js\nconst x = 1\n```\n{"a":1}')).toBe('{"a":1}');
        expect(extractJSON("```json\nnot json\n```\n[1]")).toBe("[1]");
    });

    it("returns undefined for a repair that cannot make a value", () => {
        expect(repairJSON("/")).toBeUndefined();
        expect(repairJSON("[1,,2]")).toBeUndefined();
    });
});

describe("parseLLMJSON edges", () => {
    it("returns undefined when the value is deeper than maximumDepth", async () => {
        await expect(
            parseLLMJSON({ text: "[[[1]]]", maximumDepth: 2 }),
        ).resolves.toBeUndefined();
    });

    it("throws when schema is not a Standard Schema", async () => {
        await expect(
            parseLLMJSON({ text: "{}", schema: { "~standard": {} } as never }),
        ).rejects.toThrow(TypeError);
        await expect(
            parseLLMJSON({ text: "{}", schema: "nope" as never }),
        ).rejects.toThrow(TypeError);
    });
});

describe("stream edges", () => {
    it("keeps earlier snapshots stable while a nested value grows", async () => {
        const updates = await collect(
            createJSONStream().read(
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
        await expect(collect(createJSONStream().read(source))).rejects.toThrow(
            TypeError,
        );
    });

    it("rejects a source that is not iterable", () => {
        expect(() =>
            createJSONStream().read({} as unknown as ReadableStream<string>),
        ).toThrow(TypeError);
        expect(() => createJSONStream(null as unknown as object)).toThrow(
            TypeError,
        );
    });

    it("emits a root number only after the stream ends", async () => {
        async function* chunks() {
            yield "1";
            yield "2";
        }
        const updates = await collect(createJSONStream().read(chunks()));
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
            createJSONStream({ schema }).read(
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
            createJSONStream({ maximumDepth: 1 }).read(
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
        expect(parsePartialJSON("0e1")).toEqual({ value: 0, complete: true });
        expect(parsePartialJSON("0E+1")).toEqual({ value: 0, complete: true });
        expect(parsePartialJSON("1.50")).toEqual({
            value: 1.5,
            complete: true,
        });
        expect(parsePartialJSON("1.5E2")).toEqual({
            value: 150,
            complete: true,
        });
        expect(parsePartialJSON("1e10")).toEqual({
            value: 1e10,
            complete: true,
        });
        expect(parsePartialJSON("[10, -4]")).toEqual({
            value: [10, -4],
            complete: true,
        });
    });

    it("rejects a broken number or literal where a delimiter shows it ended", () => {
        expect(parsePartialJSON("[1.]")).toBeUndefined();
        expect(parsePartialJSON("[1e]")).toBeUndefined();
        expect(parsePartialJSON("[1e+]")).toBeUndefined();
        expect(parsePartialJSON("[1ex]")).toBeUndefined();
        expect(parsePartialJSON("1x")).toBeUndefined();
        expect(parsePartialJSON("-a")).toBeUndefined();
        expect(parsePartialJSON("truee")).toBeUndefined();
        expect(parsePartialJSON("[1.5x]")).toBeUndefined();
        expect(parsePartialJSON("[1e1x]")).toBeUndefined();
    });

    it("repairs a block comment, a dangling slash, and a literal cut off at the end", () => {
        expect(repairJSON("{/**/a: 1}")).toBe('{"a":1}');
        expect(repairJSON("{/}")).toBeUndefined();
        expect(repairJSON("[hello")).toBeUndefined();
        expect(repairJSON("[tru")).toBe("[]");
        expect(repairJSON('{"a": Non')).toBe("{}");
        expect(repairJSON("[1, -Inf")).toBe("[1]");
        expect(repairJSON("{true")).toBe("{}");
        expect(repairJSON('```json\r\n{"a":1}\r\n```')).toBe('{"a":1}');
    });

    it("uses creation defaults when a call omits them", async () => {
        const parser = createLLMJSON();
        await expect(parser.parseLLMJSON({ text: '{"a":1}' })).resolves.toEqual(
            {
                value: { a: 1 },
                complete: true,
                issues: [],
            },
        );
        await expect(
            parser.parseLLMJSON({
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
        const items = await collect(parseNDJSONStream({ source: chunks() }));
        expect(items.map((item) => item.value)).toEqual([{ a: 1 }, [2]]);
    });

    it("does not emit twice when a later chunk does not change the open line", async () => {
        async function* chunks() {
            yield '{"a":';
            yield " ";
            yield "1}\n";
        }
        const items = await collect(parseNDJSONStream({ source: chunks() }));
        expect(items.at(-1)).toMatchObject({
            value: { a: 1 },
            complete: true,
            line: 1,
        });
    });

    it("decodes bytes and skips a blank line", async () => {
        const bytes = new TextEncoder().encode('{"a":1}\n\n[2]\n');
        const items = await collect(
            parseNDJSONStream({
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
        expect(parsePartialJSON("[1]//x")).toBeUndefined();
        expect(parsePartialJSON("{//x}")).toBeUndefined();
        expect(parsePartialJSON("[//1]")).toBeUndefined();
        expect(parsePartialJSON("{]")).toBeUndefined();
        expect(parsePartialJSON("[}")).toBeUndefined();
        expect(parsePartialJSON("]")).toBeUndefined();
        expect(parsePartialJSON("}")).toBeUndefined();
        expect(parsePartialJSON("[1:2]")).toBeUndefined();
        expect(parsePartialJSON(":1")).toBeUndefined();
        expect(parsePartialJSON(",")).toBeUndefined();
    });

    it("rejects a second value in a container without a comma", () => {
        expect(parsePartialJSON('["a" "b"]')).toBeUndefined();
        expect(parsePartialJSON("[true false]")).toBeUndefined();
        expect(parsePartialJSON('{"a" "b":1}')).toBeUndefined();
        expect(parsePartialJSON("{true:1}")).toBeUndefined();
    });

    it("rejects a number that continues with a non-digit after a dot or exponent sign", () => {
        expect(parsePartialJSON("1.e2")).toBeUndefined();
        expect(parsePartialJSON("[1.x]")).toBeUndefined();
        expect(parsePartialJSON("[1e+x]")).toBeUndefined();
    });

    it("parses a lowercase unicode escape, including in a key", () => {
        expect(parsePartialJSON('"\\u00ab"')).toEqual({
            value: "\u00ab",
            complete: true,
        });
        expect(parsePartialJSON('{"\\u0041":1}')).toEqual({
            value: { A: 1 },
            complete: true,
        });
        expect(parsePartialJSON('{"\\u0041":')).toEqual({
            value: {},
            complete: false,
            truncatedAt: "/A",
        });
    });

    it("repairs a missing comma before a string or a later property", () => {
        expect(repairJSON('[1 "two"]')).toBe('[1,"two"]');
        expect(repairJSON('{"a":1 "b":2}')).toBe('{"a":1,"b":2}');
    });
});

describe("options objects", () => {
    it("rejects an array in place of the options object", () => {
        expect(() => parsePartialJSON("[]", [] as unknown as object)).toThrow(
            'parsePartialJSON: expected "options" to be an object, but received an array of length 0.',
        );
        expect(() => createLLMJSON([] as unknown as object)).toThrow(
            'createLLMJSON: expected "options" to be an object, but received an array of length 0.',
        );
        expect(() => createJSONStream([] as unknown as object)).toThrow(
            'createJSONStream: expected "options" to be an object, but received an array of length 0.',
        );
        expect(() => parseNDJSONStream([] as never)).toThrow(
            'parseNDJSONStream: expected "options" to be an object, but received an array of length 0.',
        );
    });

    it("rejects an array passed to parseLLMJSON", async () => {
        await expect(parseLLMJSON([] as never)).rejects.toThrow(
            'parseLLMJSON: expected "options" to be an object, but received an array of length 0.',
        );
    });
});
