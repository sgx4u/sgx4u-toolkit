import { describe, expect, it } from "vitest";
import { countWords } from "./count-words.js";
describe("countWords", () => {
    it("counts split words", () => {
        expect(countWords("foo bar")).toBe(2);
        expect(countWords("fooBar")).toBe(2);
        expect(countWords("")).toBe(0);
        expect(countWords(null as unknown as string)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(countWords(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: 0,
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: 1,
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: 1,
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: 1,
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: 1,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(countWords(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() => countWords({ value: "a", locale: "" })).toThrow(
            RangeError,
        );
        expect(() => countWords({ value: "a", locale: 1 as never })).toThrow(
            TypeError,
        );
    });
});

describe("countWords with a locale", () => {
    it("counts words using the given locale", () => {
        expect(countWords({ value: "foo bar baz", locale: "en" })).toBe(3);
    });
});
