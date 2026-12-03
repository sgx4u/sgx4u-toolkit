import { describe, expect, it } from "vitest";
import { parsePartialJson } from "../index.js";

/** A function whose `name` is empty, so error text says `a function`. */
function createAnonymousFunction(): () => undefined {
    return function () {
        return undefined;
    };
}

function createTaggedObject(tag: string): object {
    const value = Object.create(Object.create(null)) as {
        [Symbol.toStringTag]?: string;
    };
    value[Symbol.toStringTag] = tag;
    return value;
}

function createFunctionWithThrowingName(): object {
    return new Proxy(
        function parse() {
            return undefined;
        },
        {
            get(target, property, receiver) {
                if (property === "name") {
                    throw new Error("no");
                }

                return Reflect.get(target, property, receiver);
            },
        },
    );
}

function createArrayWithThrowingLength(): unknown[] {
    return new Proxy([1, 2, 3], {
        get(target, property, receiver) {
            if (property === "length") {
                throw new Error("no");
            }

            return Reflect.get(target, property, receiver);
        },
    });
}

function createObjectWithThrowingTag(): object {
    const value = Object.create(Object.create(null));
    Object.defineProperty(value, Symbol.toStringTag, {
        get() {
            throw new Error("no");
        },
    });
    return value;
}

describe("parsePartialJson", () => {
    it("parses a whole JSON value and reports it complete", () => {
        expect(parsePartialJson('{"a":1,"b":[true,null,"x"]}')).toEqual({
            value: { a: 1, b: [true, null, "x"] },
            complete: true,
        });
        expect(parsePartialJson("  [1, 2]  ")).toEqual({
            value: [1, 2],
            complete: true,
        });
        expect(parsePartialJson("12")).toEqual({ value: 12, complete: true });
        expect(parsePartialJson("true")).toEqual({
            value: true,
            complete: true,
        });
        expect(parsePartialJson("null")).toEqual({
            value: null,
            complete: true,
        });
    });

    it.each([
        {
            scenario: "a complete number inside an object that is cut off",
            text: '{"a": 12',
            truncatedNumber: "drop" as const,
            value: {},
            truncatedAt: "/a",
        },
        {
            scenario: "a complete number kept when asked",
            text: '{"a": 12',
            truncatedNumber: "keep" as const,
            value: { a: 12 },
            truncatedAt: "/a",
        },
        {
            scenario: "a fraction that never got a digit",
            text: '{"a": 1.',
            truncatedNumber: "drop" as const,
            value: {},
            truncatedAt: "/a",
        },
        {
            scenario: "a fraction that keep also refuses",
            text: '{"a": 1.',
            truncatedNumber: "keep" as const,
            value: {},
            truncatedAt: "/a",
        },
        {
            scenario: "a lone minus",
            text: '{"a": -',
            truncatedNumber: "keep" as const,
            value: {},
            truncatedAt: "/a",
        },
        {
            scenario: "an exponent with no digit",
            text: '{"a": 1e',
            truncatedNumber: "keep" as const,
            value: {},
            truncatedAt: "/a",
        },
        {
            scenario: "an array whose last number is still open",
            text: "[1, 2, 3",
            truncatedNumber: "drop" as const,
            value: [1, 2],
            truncatedAt: "/2",
        },
        {
            scenario: "an array whose last number is kept",
            text: "[1, 2, 3",
            truncatedNumber: "keep" as const,
            value: [1, 2, 3],
            truncatedAt: "/2",
        },
    ])("parses $scenario", ({ text, truncatedNumber, value, truncatedAt }) => {
        expect(parsePartialJson(text, { truncatedNumber })).toEqual({
            value,
            complete: false,
            truncatedAt,
        });
    });

    it("keeps a partial string and drops a partial literal or a key with no value", () => {
        expect(parsePartialJson('{"a": "hel')).toEqual({
            value: { a: "hel" },
            complete: false,
            truncatedAt: "/a",
        });
        expect(parsePartialJson('{"a": tru')).toEqual({
            value: {},
            complete: false,
            truncatedAt: "/a",
        });
        expect(parsePartialJson('{"a":')).toEqual({
            value: {},
            complete: false,
            truncatedAt: "/a",
        });
        expect(parsePartialJson("tru")).toBeUndefined();
        expect(parsePartialJson("-")).toBeUndefined();
        expect(parsePartialJson("1.")).toBeUndefined();
        expect(parsePartialJson("1e")).toBeUndefined();
    });

    it("returns undefined for malformed JSON and for empty text", () => {
        expect(parsePartialJson('{"a" 1}')).toBeUndefined();
        expect(parsePartialJson("[1,,2]")).toBeUndefined();
        expect(parsePartialJson("[1,]")).toBeUndefined();
        expect(parsePartialJson("[1 2]")).toBeUndefined();
        expect(parsePartialJson("")).toBeUndefined();
        expect(parsePartialJson("   ")).toBeUndefined();
        expect(parsePartialJson("[1, 2] trailing")).toBeUndefined();
    });

    it("keeps __proto__ as an own data property", () => {
        const parsed = parsePartialJson(
            '{"__proto__":{"polluted":1},"constructor":1,"prototype":2}',
        );
        expect(parsed?.complete).toBe(true);
        expect(Object.getPrototypeOf(parsed?.value)).toBe(Object.prototype);
        expect(Object.hasOwn(parsed?.value as object, "__proto__")).toBe(true);
        expect(Object.hasOwn(parsed?.value as object, "constructor")).toBe(
            true,
        );
        expect(Object.hasOwn(parsed?.value as object, "prototype")).toBe(true);
        expect(({} as { polluted?: unknown }).polluted).toBeUndefined();
    });

    it("returns undefined past maximumDepth and throws for a bad option", () => {
        expect(parsePartialJson("[[1]]", { maximumDepth: 1 })).toBeUndefined();
        expect(parsePartialJson("[1]", { maximumDepth: 1 })).toEqual({
            value: [1],
            complete: true,
        });
        expect(() => parsePartialJson(1 as unknown as string)).toThrow(
            TypeError,
        );
        expect(() => parsePartialJson("[]", { maximumDepth: 0 })).toThrow(
            RangeError,
        );
        expect(() => parsePartialJson("[]", { maximumDepth: 1.5 })).toThrow(
            RangeError,
        );
        expect(() =>
            parsePartialJson("[]", { truncatedNumber: "nope" as "drop" }),
        ).toThrow(TypeError);
        expect(() => parsePartialJson("[]", [] as unknown as object)).toThrow(
            TypeError,
        );
    });

    it.each([
        { text: 1, received: "1", scenario: "a number" },
        {
            text: createAnonymousFunction(),
            received: "a function",
            scenario: "an anonymous function",
        },
        {
            text: function parse() {
                return undefined;
            },
            received: "a function named parse",
            scenario: "a named function",
        },
        { text: {}, received: "an object", scenario: "a plain object" },
        { text: new Date(), received: "a Date", scenario: "a Date" },
    ])("names $scenario as the received text", ({ text, received }) => {
        expect(() => parsePartialJson(text as never)).toThrow(
            new TypeError(
                `parsePartialJson: expected "text" to be a string, but received ${received}.`,
            ),
        );
    });

    it.each([
        {
            options: [1, 2, 3],
            received: "an array of length 3",
            scenario: "an array",
        },
        {
            options: function parse() {
                return undefined;
            },
            received: "a function named parse",
            scenario: "a named function",
        },
        { options: 1, received: "1", scenario: "a number" },
    ])("names $scenario as the received options", ({ options, received }) => {
        expect(() => parsePartialJson("[]", options as never)).toThrow(
            new TypeError(
                `parsePartialJson: expected "options" to be an object, but received ${received}.`,
            ),
        );
    });

    it("matches JSON.parse for escapes, -0, and duplicate keys", () => {
        const text = '{"z":"\\u0041\\n\\t","n":-0,"z":2}';
        const parsed = parsePartialJson(text);
        expect(parsed).toEqual({ value: JSON.parse(text), complete: true });
        expect(Object.is((parsed?.value as { n: number }).n, -0)).toBe(true);
    });

    it("closes open containers and records a nested pointer", () => {
        expect(parsePartialJson('{"n":{"a":1')).toEqual({
            value: { n: {} },
            complete: false,
            truncatedAt: "/n/a",
        });
        expect(
            parsePartialJson('{"n":{"a":1', { truncatedNumber: "keep" }),
        ).toEqual({
            value: { n: { a: 1 } },
            complete: false,
            truncatedAt: "/n/a",
        });
        expect(parsePartialJson('{"n":{"a":"x')).toEqual({
            value: { n: { a: "x" } },
            complete: false,
            truncatedAt: "/n/a",
        });
        expect(parsePartialJson("[")).toEqual({
            value: [],
            complete: false,
            truncatedAt: "/0",
        });
        expect(parsePartialJson("{")).toEqual({
            value: {},
            complete: false,
            truncatedAt: "",
        });
        expect(parsePartialJson('{"a/b":')).toEqual({
            value: {},
            complete: false,
            truncatedAt: "/a~1b",
        });
    });

    it("drops a dangling escape instead of looping", () => {
        expect(parsePartialJson('{"a":"hello\\')).toEqual({
            value: { a: "hello" },
            complete: false,
            truncatedAt: "/a",
        });
    });
});

describe("parsePartialJson received-value wording", () => {
    it.each([
        {
            value: new Uint8Array(2),
            received: "an Uint8Array",
            scenario: "a Uint8Array",
        },
        {
            value: createTaggedObject("Module"),
            received: "a Module",
            scenario: "a tagged object",
        },
        {
            value: createTaggedObject("URL"),
            received: "an URL",
            scenario: "a vowel-tagged object",
        },
        {
            value: Object.create(Object.create(null)),
            received: "an object",
            scenario: "a nameless object",
        },
        {
            value: createArrayWithThrowingLength(),
            received: "an object",
            scenario: "an array whose length throws",
        },
        {
            value: createFunctionWithThrowingName(),
            received: "a function",
            scenario: "a function whose name throws",
        },
        {
            value: createObjectWithThrowingTag(),
            received: "an object",
            scenario: "an object whose tag throws",
        },
    ])("names $scenario in the error message", ({ value, received }) => {
        expect(() => parsePartialJson(value as never)).toThrow(
            new TypeError(
                `parsePartialJson: expected "text" to be a string, but received ${received}.`,
            ),
        );
    });
});
