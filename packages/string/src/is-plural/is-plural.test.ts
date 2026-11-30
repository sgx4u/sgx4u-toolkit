import { describe, expect, it } from "vitest";
import { isPlural } from "./is-plural.js";
describe("isPlural", () => {
    it("detects plurals and uncountables", () => {
        expect(isPlural("cats")).toBe(true);
        expect(isPlural("cat")).toBe(false);
        expect(isPlural("sheep")).toBe(true);
        expect(isPlural("")).toBe(false);
        expect(isPlural(null as unknown as string)).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isPlural(null as never)).toBe(false);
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
        expect(isPlural(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() => isPlural({ value: "a", locale: "" })).toThrow(RangeError);
        expect(() => isPlural({ value: "a", locale: 1 as never })).toThrow(
            TypeError,
        );
    });
});
