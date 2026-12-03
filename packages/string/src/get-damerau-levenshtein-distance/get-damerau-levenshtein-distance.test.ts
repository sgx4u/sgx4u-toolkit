import fc from "fast-check";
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

describe("getDamerauLevenshteinDistance transpositions with edits between", () => {
    it.each([
        {
            first: "ca",
            second: "abc",
            expected: 2,
            scenario: "a swap followed by an insertion between the pair",
        },
        {
            first: "abc",
            second: "ca",
            expected: 2,
            scenario: "the same pair in the other order",
        },
        {
            first: "abcdef",
            second: "badcfe",
            expected: 3,
            scenario: "three separate swaps",
        },
    ])("measures $scenario", ({ first, second, expected }) => {
        expect(getDamerauLevenshteinDistance({ first, second })).toBe(expected);
    });

    it("returns 0 quickly for two equal long strings", () => {
        const value = "ab".repeat(25_000);
        expect(
            getDamerauLevenshteinDistance({
                first: value,
                second: value,
                unit: "codeUnit",
            }),
        ).toBe(0);
    });

    it("keeps the triangle inequality where a restricted alignment breaks it", () => {
        // "ca" -> "ac" -> "abc" takes 1 + 1 edits, so "ca" -> "abc" cannot take 3.
        expect(
            getDamerauLevenshteinDistance({ first: "ca", second: "ac" }),
        ).toBe(1);
        expect(
            getDamerauLevenshteinDistance({ first: "ac", second: "abc" }),
        ).toBe(1);
        expect(
            getDamerauLevenshteinDistance({ first: "ca", second: "abc" }),
        ).toBe(2);
    });

    it("is symmetric and keeps the triangle inequality on short strings", () => {
        const shortText = fc.string({
            unit: fc.constantFrom("a", "b", "c"),
            maxLength: 6,
        });
        fc.assert(
            fc.property(
                shortText,
                shortText,
                shortText,
                (first, second, third) => {
                    const distance = (left: string, right: string): number =>
                        getDamerauLevenshteinDistance({
                            first: left,
                            second: right,
                        }) as number;
                    return (
                        distance(first, second) === distance(second, first) &&
                        distance(first, third) <=
                            distance(first, second) + distance(second, third)
                    );
                },
            ),
            { seed: 20_261_202, numRuns: 500 },
        );
    });
});
