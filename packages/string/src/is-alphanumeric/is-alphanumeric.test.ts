import { describe, expect, it } from "vitest";
import { isAlphanumeric } from "./is-alphanumeric.js";

describe("isAlphanumeric", () => {
    it("allows letters and digits", () => {
        expect(isAlphanumeric("abc123")).toBe(true);
        expect(isAlphanumeric("")).toBe(false);
        expect(isAlphanumeric("ab c")).toBe(false);
        expect(isAlphanumeric({ value: "abc123", locale: "ascii" })).toBe(true);
        expect(isAlphanumeric({ value: "ä1", locale: "ascii" })).toBe(false);
        expect(isAlphanumeric({ value: "١٢٣", locale: "ar" })).toBe(true);
        expect(isAlphanumeric({ value: "abc123", locale: "en" })).toBe(true);
        expect(isAlphanumeric(null)).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isAlphanumeric(null as never)).toBe(false);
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
            expected: true,
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: true,
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: true,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(isAlphanumeric(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() => isAlphanumeric({ value: "a", locale: "" })).toThrow(
            RangeError,
        );
        expect(() =>
            isAlphanumeric({ value: "a", locale: 1 as never }),
        ).toThrow(TypeError);
    });
});
