import { describe, expect, it } from "vitest";
import { collapseWhitespace } from "./collapse-whitespace.js";
describe("collapseWhitespace", () => {
    it("collapses runs and trims ends", () => {
        expect(collapseWhitespace("  a   b  ")).toBe("a b");
        expect(collapseWhitespace("a\u00A0\u00A0b")).toBe("a b");
        expect(collapseWhitespace("\uFEFFa")).toBe("\uFEFFa");
        expect(collapseWhitespace("")).toBe("");
        expect(collapseWhitespace(null)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(collapseWhitespace(null as never)).toBeUndefined();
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
        expect(collapseWhitespace(input)).toEqual(expected);
    });
});
