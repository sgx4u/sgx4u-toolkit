import { describe, expect, it } from "vitest";
import { isLocaleIdentifier } from "./is-locale-identifier.js";
describe("isLocaleIdentifier", () => {
    it("accepts BCP 47", () => {
        expect(isLocaleIdentifier("en-US")).toBe(true);
        expect(isLocaleIdentifier("en_US")).toBe(false);
        expect(isLocaleIdentifier("")).toBe(false);
        expect(isLocaleIdentifier("not a locale !!!")).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isLocaleIdentifier(null as never)).toBe(false);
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
        expect(isLocaleIdentifier(input)).toEqual(expected);
    });
});
