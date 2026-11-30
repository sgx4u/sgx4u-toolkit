import { describe, expect, it } from "vitest";
import { isLowerCase } from "./is-lower-case.js";

describe("isLowerCase", () => {
    it("requires a cased letter that is already lower", () => {
        expect(isLowerCase("abc")).toBe(true);
        expect(isLowerCase("abc123")).toBe(true);
        expect(isLowerCase("ABC")).toBe(false);
        expect(isLowerCase("123")).toBe(false);
        expect(isLowerCase("")).toBe(false);
        expect(isLowerCase(null)).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isLowerCase(null as never)).toBe(false);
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
            expected: false,
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: false,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(isLowerCase(input)).toEqual(expected);
    });
});
