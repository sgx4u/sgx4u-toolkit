import { describe, expect, it } from "vitest";
import { escapeJavaScriptString } from "./escape-javascript-string.js";
describe("escapeJavaScriptString", () => {
    it("escapes quotes and controls", () => {
        expect(escapeJavaScriptString('a"b')).toBe('a\\"b');
        expect(escapeJavaScriptString("a\nb")).toBe("a\\nb");
        expect(escapeJavaScriptString("\u2028")).toBe("\\u2028");
        expect(escapeJavaScriptString(null)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(escapeJavaScriptString(null as never)).toBeUndefined();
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
        expect(escapeJavaScriptString(input)).toEqual(expected);
    });
});
