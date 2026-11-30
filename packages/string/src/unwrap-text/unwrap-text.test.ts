import { describe, expect, it } from "vitest";
import { unwrapText } from "./unwrap-text.js";
describe("unwrapText", () => {
    it("joins lines and keeps paragraph breaks", () => {
        expect(unwrapText("hello\nworld")).toBe("hello world");
        expect(unwrapText("hello\n\nworld")).toBe("hello\n\nworld");
        expect(unwrapText("hello\r\nworld")).toBe("hello world");
        expect(unwrapText("hello\n \nworld")).toBe("hello\n\nworld");
        expect(unwrapText(null)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(unwrapText(null as never)).toBeUndefined();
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
        expect(unwrapText(input)).toEqual(expected);
    });
});
