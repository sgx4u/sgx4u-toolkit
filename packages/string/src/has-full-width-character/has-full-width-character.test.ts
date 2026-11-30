import { describe, expect, it } from "vitest";
import { hasFullWidthCharacter } from "./has-full-width-character.js";

describe("hasFullWidthCharacter", () => {
    it("detects wide characters and emoji", () => {
        expect(hasFullWidthCharacter("あ")).toBe(true);
        expect(hasFullWidthCharacter("Ａ")).toBe(true);
        expect(hasFullWidthCharacter("😀")).toBe(true);
        expect(hasFullWidthCharacter("abc")).toBe(false);
        expect(hasFullWidthCharacter("")).toBe(false);
        expect(hasFullWidthCharacter(null)).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(hasFullWidthCharacter(null as never)).toBe(false);
    });
    it.each([
        {
            input: "",
            expected: false,
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: true,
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
            expected: true,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(hasFullWidthCharacter(input)).toEqual(expected);
    });
});
