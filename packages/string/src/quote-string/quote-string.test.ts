import { describe, expect, it } from "vitest";
import { quoteString } from "./quote-string.js";
describe("quoteString", () => {
    it("quotes and escapes", () => {
        expect(quoteString("a")).toBe('"a"');
        expect(quoteString({ value: "a" })).toBe('"a"');
        expect(quoteString({ value: 'a"b', style: "double" })).toBe('"a\\"b"');
        expect(quoteString({ value: "a\\b" })).toBe('"a\\\\b"');
        expect(quoteString({ value: "a", style: "single" })).toBe("'a'");
        expect(quoteString({ value: "a`b", style: "backtick" })).toBe(
            "`a\\`b`",
        );
        expect(() =>
            quoteString({ value: "a", style: "none" as "double" }),
        ).toThrow(RangeError);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(quoteString(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: '""',
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: '"👨\u200d👩\u200d👧"',
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: '"e\u0301"',
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: '"مرحبا"',
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: '"你好"',
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(quoteString(input)).toEqual(expected);
    });
});
