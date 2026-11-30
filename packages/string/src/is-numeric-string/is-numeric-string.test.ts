import { describe, expect, it } from "vitest";
import { isNumericString } from "./is-numeric-string.js";

describe("isNumericString", () => {
    it("accepts digits and the optional sign or decimal", () => {
        expect(isNumericString("42")).toBe(true);
        expect(isNumericString("")).toBe(false);
        expect(isNumericString("-1")).toBe(false);
        expect(isNumericString({ value: "-1", allowSign: true })).toBe(true);
        expect(isNumericString({ value: "1.5", allowDecimal: true })).toBe(
            true,
        );
        expect(isNumericString({ value: "1.", allowDecimal: true })).toBe(
            false,
        );
        expect(isNumericString({ value: "1.2.3", allowDecimal: true })).toBe(
            false,
        );
        expect(isNumericString(null)).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isNumericString(null as never)).toBe(false);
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
        expect(isNumericString(input)).toEqual(expected);
    });
});
