import { describe, expect, it } from "vitest";
import { extractJson } from "../index.js";

describe("extractJson", () => {
    it("returns the first object or array and drops the surrounding prose", () => {
        expect(extractJson('Sure {"a": 1} thanks')).toBe('{"a": 1}');
        expect(extractJson("before [1, 2, 3] after")).toBe("[1, 2, 3]");
        expect(extractJson('{"a": 1}{"b": 2}')).toBe('{"a": 1}');
    });

    it("skips a bracketed word in prose and returns the JSON after it", () => {
        expect(extractJson("see [todo] then [1, 2]")).toBe("[1, 2]");
        expect(extractJson('See [docs] then {"a":1}')).toBe('{"a":1}');
        expect(extractJson("[note] {a: 1}")).toBe("{a: 1}");
        expect(extractJson("only [todo] here")).toBeUndefined();
    });

    it("returns a value nested deeper than the repair cap whole", () => {
        const deep = "[".repeat(600) + "]".repeat(600);
        expect(extractJson(`x ${deep} y`)).toBe(deep);
    });

    it("keeps the Python and JavaScript literals a repair can read", () => {
        expect(extractJson("[True, None, NaN, -Infinity]")).toBe(
            "[True, None, NaN, -Infinity]",
        );
    });

    it("returns a truncated value through the end of the text", () => {
        expect(extractJson('here {"a": 1')).toBe('{"a": 1');
        expect(extractJson("here [1, 2")).toBe("[1, 2");
    });

    it("prefers a json fence, then an untagged fence, over prose", () => {
        expect(
            extractJson('Ignore {"skip": true}\n```json\n{"use": true}\n```'),
        ).toBe('{"use": true}');
        expect(extractJson('```\n{"a": 1}\n```')).toBe('{"a": 1}');
        expect(extractJson('```json\n{"a": 1')).toBe('{"a": 1');
        expect(extractJson('```json {"a": 1} ```')).toBe('{"a": 1}');
    });

    it("skips a bracket that is not a JSON value", () => {
        expect(extractJson('Use {braces} then {"a":1}')).toBe('{"a":1}');
        expect(extractJson("no json here")).toBeUndefined();
        expect(extractJson("")).toBeUndefined();
        expect(extractJson("the answer is 42")).toBeUndefined();
    });

    it("throws when text is not a string", () => {
        expect(() => extractJson(1 as unknown as string)).toThrow(TypeError);
    });

    it("reads an unclosed untagged fence and a fenced language with a digit", () => {
        expect(extractJson('```\n{"a": 1}')).toBe('{"a": 1}');
        expect(extractJson('```json5\n{"a": 1}\n```')).toBe('{"a": 1}');
    });
});
