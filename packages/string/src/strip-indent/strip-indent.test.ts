import { describe, expect, it } from "vitest";
import { stripIndent } from "./strip-indent.js";
describe("stripIndent", () => {
    it("keeps an unindented first line and does not drop newlines", () => {
        expect(stripIndent("a\n  b\n   c")).toBe("a\nb\n c");
        expect(stripIndent("\n  a\n")).toBe("\na\n");
        expect(stripIndent(null)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(stripIndent(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: "",
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: "👨\u200d👩\u200d👧",
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: "e\u0301",
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: "مرحبا",
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: "你好",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(stripIndent(input)).toEqual(expected);
    });
});
