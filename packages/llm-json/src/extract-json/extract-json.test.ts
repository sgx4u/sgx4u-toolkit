import { describe, expect, it } from "vitest";
import { extractJSON } from "../index.js";

describe("extractJSON", () => {
    it("returns the first object or array and drops the surrounding prose", () => {
        expect(extractJSON('Sure {"a": 1} thanks')).toBe('{"a": 1}');
        expect(extractJSON("before [1, 2, 3] after")).toBe("[1, 2, 3]");
        expect(extractJSON('{"a": 1}{"b": 2}')).toBe('{"a": 1}');
    });

    it("skips a bracketed word in prose and returns the JSON after it", () => {
        expect(extractJSON("see [todo] then [1, 2]")).toBe("[1, 2]");
        expect(extractJSON('See [docs] then {"a":1}')).toBe('{"a":1}');
        expect(extractJSON("[note] {a: 1}")).toBe("{a: 1}");
        expect(extractJSON("only [todo] here")).toBeUndefined();
    });

    it("returns a value nested deeper than the repair cap whole", () => {
        const deep = "[".repeat(600) + "]".repeat(600);
        expect(extractJSON(`x ${deep} y`)).toBe(deep);
    });

    it("keeps the Python and JavaScript literals a repair can read", () => {
        expect(extractJSON("[True, None, NaN, -Infinity]")).toBe(
            "[True, None, NaN, -Infinity]",
        );
    });

    it("returns a truncated value through the end of the text", () => {
        expect(extractJSON('here {"a": 1')).toBe('{"a": 1');
        expect(extractJSON("here [1, 2")).toBe("[1, 2");
    });

    it("prefers a json fence, then an untagged fence, over prose", () => {
        expect(
            extractJSON('Ignore {"skip": true}\n```json\n{"use": true}\n```'),
        ).toBe('{"use": true}');
        expect(extractJSON('```\n{"a": 1}\n```')).toBe('{"a": 1}');
        expect(extractJSON('```json\n{"a": 1')).toBe('{"a": 1');
        expect(extractJSON('```json {"a": 1} ```')).toBe('{"a": 1}');
    });

    it("skips a bracket that is not a JSON value", () => {
        expect(extractJSON('Use {braces} then {"a":1}')).toBe('{"a":1}');
        expect(extractJSON("no json here")).toBeUndefined();
        expect(extractJSON("")).toBeUndefined();
        expect(extractJSON("the answer is 42")).toBeUndefined();
    });

    it("throws when text is not a string", () => {
        expect(() => extractJSON(1 as unknown as string)).toThrow(TypeError);
    });

    it("reads an unclosed untagged fence and a fenced language with a digit", () => {
        expect(extractJSON('```\n{"a": 1}')).toBe('{"a": 1}');
        expect(extractJSON('```json5\n{"a": 1}\n```')).toBe('{"a": 1}');
    });
});
