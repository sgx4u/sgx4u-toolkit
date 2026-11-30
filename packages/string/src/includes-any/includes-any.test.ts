import { describe, expect, it } from "vitest";
import { includesAny } from "./includes-any.js";
describe("includesAny", () => {
    it("accepts one match", () => {
        expect(includesAny({ value: "hello", searches: ["x", "ell"] })).toBe(
            true,
        );
        expect(includesAny({ value: "hello", searches: [] })).toBe(false);
        expect(
            includesAny({ value: 1 as unknown as string, searches: ["a"] }),
        ).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(includesAny(null as never)).toBe(false);
    });
    it.each([
        {
            input: { value: "", searches: ["x", "ell"] },
            expected: false,
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧", searches: ["x", "ell"] },
            expected: false,
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301", searches: ["x", "ell"] },
            expected: false,
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا", searches: ["x", "ell"] },
            expected: false,
            scenario: "Arabic text",
        },
        {
            input: { value: "你好", searches: ["x", "ell"] },
            expected: false,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(includesAny(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() =>
            includesAny({ value: "hello", searches: ["x", "ell"], locale: "" }),
        ).toThrow(RangeError);
        expect(() =>
            includesAny({
                value: "hello",
                searches: ["x", "ell"],
                locale: 1 as never,
            }),
        ).toThrow(TypeError);
    });
});

describe("includesAny option checks", () => {
    it.each([
        { searches: "a", scenario: "searches is a string" },
        { searches: ["a", 5], scenario: "searches holds a non-string" },
    ])("throws a TypeError when $scenario", ({ searches }) => {
        expect(() =>
            includesAny({ value: "abc", searches: searches as never }),
        ).toThrow(TypeError);
    });

    it("accepts a locale", () => {
        expect(
            includesAny({
                value: "ABC",
                searches: ["abc"],
                ignoreCase: true,
                locale: "en",
            }),
        ).toBe(true);
    });

    it("folds the text once with the search locale", () => {
        expect(
            includesAny({
                value: "I",
                searches: ["x", "ı"],
                ignoreCase: true,
                locale: "tr-TR",
            }),
        ).toBe(true);
        expect(
            includesAny({
                value: "I",
                searches: ["ı"],
                ignoreCase: true,
                locale: "en",
            }),
        ).toBe(false);
    });
});
