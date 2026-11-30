import { describe, expect, it } from "vitest";
import { hasHalfWidthCharacter } from "./has-half-width-character.js";

describe("hasHalfWidthCharacter", () => {
    it("detects halfwidth forms", () => {
        expect(hasHalfWidthCharacter("ｱ")).toBe(true);
        expect(hasHalfWidthCharacter("abc")).toBe(false);
        expect(hasHalfWidthCharacter("あ")).toBe(false);
        expect(hasHalfWidthCharacter(null)).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(hasHalfWidthCharacter(null as never)).toBe(false);
    });
    it.each([
        {
            input: "",
            expected: false,
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: false,
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: false,
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: false,
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: false,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(hasHalfWidthCharacter(input)).toEqual(expected);
    });
});
