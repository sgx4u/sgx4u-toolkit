import { describe, expect, it } from "vitest";
import { isKebabCase } from "./is-kebab-case.js";

describe("isKebabCase", () => {
    it("accepts the kebab-case conversion", () => {
        expect(isKebabCase("xml-http-request")).toBe(true);
        expect(isKebabCase("foo")).toBe(true);
        expect(isKebabCase("fooBar")).toBe(false);
        expect(isKebabCase("")).toBe(false);
        expect(isKebabCase(null)).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isKebabCase(null as never)).toBe(false);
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
        expect(isKebabCase(input)).toEqual(expected);
    });
});
