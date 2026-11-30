import { describe, expect, it } from "vitest";
import { isUpperCase } from "./is-upper-case.js";

describe("isUpperCase", () => {
    it("requires a cased letter that is already upper", () => {
        expect(isUpperCase("ABC")).toBe(true);
        expect(isUpperCase("abc")).toBe(false);
        expect(isUpperCase("123")).toBe(false);
        expect(isUpperCase("")).toBe(false);
        expect(isUpperCase(1)).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isUpperCase(null as never)).toBe(false);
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
        expect(isUpperCase(input)).toEqual(expected);
    });
});
