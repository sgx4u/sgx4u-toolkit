import { describe, expect, it } from "vitest";
import { escapeMarkdown } from "./escape-markdown.js";
describe("escapeMarkdown", () => {
    it("escapes markup punctuation", () => {
        expect(escapeMarkdown("*hi*")).toBe("\\*hi\\*");
        expect(escapeMarkdown("a_b")).toBe("a\\_b");
        expect(escapeMarkdown(null)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(escapeMarkdown(null as never)).toBeUndefined();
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
        expect(escapeMarkdown(input)).toEqual(expected);
    });
});
