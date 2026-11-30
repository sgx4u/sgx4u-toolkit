import { describe, expect, it } from "vitest";
import { getDamerauLevenshteinDistance } from "./get-damerau-levenshtein-distance.js";
describe("getDamerauLevenshteinDistance", () => {
    it("measures the pair", () => {
        expect(
            getDamerauLevenshteinDistance({
                first: "kitten",
                second: "kitten",
            }),
        ).toBe(0);
        expect(
            getDamerauLevenshteinDistance({
                first: 1 as unknown as string,
                second: "a",
            }),
        ).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(getDamerauLevenshteinDistance(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { first: "", second: "ba" },
            expected: 2,
            scenario: "an empty string",
        },
        {
            input: { first: "👨‍👩‍👧", second: "ba" },
            expected: 2,
            scenario: "a family emoji grapheme",
        },
        {
            input: {
                first: "e\u0301",
                second: "ba",
            },
            expected: 2,
            scenario: "a combining mark",
        },
        {
            input: { first: "مرحبا", second: "ba" },
            expected: 5,
            scenario: "Arabic text",
        },
        {
            input: { first: "你好", second: "ba" },
            expected: 2,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(getDamerauLevenshteinDistance(input)).toEqual(expected);
    });
    it("throws when unit is unknown", () => {
        expect(() =>
            getDamerauLevenshteinDistance({
                first: "ab",
                second: "ba",
                unit: "nope" as never,
            }),
        ).toThrow(RangeError);
    });
});

describe("getDamerauLevenshteinDistance transpositions and edits", () => {
    it.each([
        { first: "ab", second: "ba", expected: 1, scenario: "a swapped pair" },
        {
            first: "abcd",
            second: "acbd",
            expected: 1,
            scenario: "a swapped pair inside a word",
        },
        {
            first: "kitten",
            second: "sitting",
            expected: 3,
            scenario: "a substitution and two insertions",
        },
        {
            first: "",
            second: "abc",
            expected: 3,
            scenario: "an empty first string",
        },
        {
            first: "abc",
            second: "",
            expected: 3,
            scenario: "an empty second string",
        },
        {
            first: "same",
            second: "same",
            expected: 0,
            scenario: "equal strings",
        },
    ])("measures $scenario", ({ first, second, expected }) => {
        expect(getDamerauLevenshteinDistance({ first, second })).toBe(expected);
    });
});

describe("getDamerauLevenshteinDistance edits", () => {
    it.each([
        {
            first: "ab",
            second: "ba",
            expected: 1,
            scenario: "one adjacent transposition",
        },
        { first: "abc", second: "ab", expected: 1, scenario: "one deletion" },
    ])("counts $expected edit for $scenario", ({ first, second, expected }) => {
        expect(getDamerauLevenshteinDistance({ first, second })).toBe(expected);
    });
});
