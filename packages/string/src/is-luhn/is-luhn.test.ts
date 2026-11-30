import { describe, expect, it } from "vitest";
import { isLuhn } from "./is-luhn.js";
describe("isLuhn", () => {
    it("checks the Visa test number", () => {
        expect(isLuhn("4242424242424242")).toBe(true);
        expect(isLuhn("4242424242424243")).toBe(false);
        expect(isLuhn("abc")).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isLuhn(null as never)).toBe(false);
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
        expect(isLuhn(input)).toEqual(expected);
    });
});
