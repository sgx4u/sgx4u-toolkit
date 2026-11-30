import { describe, expect, it } from "vitest";
import { getSimilarity } from "./get-similarity.js";
describe("getSimilarity", () => {
    it("scores 1 for equals and supports the other algorithms", () => {
        expect(getSimilarity({ first: "abc", second: "abc" })).toBe(1);
        expect(
            getSimilarity({
                first: "",
                second: "",
                algorithm: "normalized-levenshtein",
            }),
        ).toBe(1);
        expect(
            getSimilarity({ first: "ab", second: "ac", algorithm: "dice" }),
        ).toBeGreaterThanOrEqual(0);
        expect(() =>
            getSimilarity({
                first: "a",
                second: "a",
                algorithm: "xyz" as "dice",
            }),
        ).toThrow(RangeError);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(getSimilarity(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { first: "", second: "sitting" },
            expected: 0,
            scenario: "an empty string",
        },
        {
            input: { first: "👨‍👩‍👧", second: "sitting" },
            expected: 0,
            scenario: "a family emoji grapheme",
        },
        {
            input: { first: "e\u0301", second: "sitting" },
            expected: 0,
            scenario: "a combining mark",
        },
        {
            input: { first: "مرحبا", second: "sitting" },
            expected: 0,
            scenario: "Arabic text",
        },
        {
            input: { first: "你好", second: "sitting" },
            expected: 0,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(getSimilarity(input)).toEqual(expected);
    });
});

describe("getSimilarity with a non-string side", () => {
    it.each([
        { first: 5, second: "a", scenario: "a non-string first" },
        { first: "a", second: 5, scenario: "a non-string second" },
    ])("returns undefined for $scenario", ({ first, second }) => {
        expect(getSimilarity({ first, second } as never)).toBeUndefined();
    });
});

describe("getSimilarity normalized Levenshtein edges", () => {
    it.each([
        { first: "", second: "", expected: 1, scenario: "two empty strings" },
        { first: "a", second: "", expected: 0, scenario: "one empty string" },
    ])("scores $expected for $scenario", ({ first, second, expected }) => {
        expect(
            getSimilarity({
                first,
                second,
                algorithm: "normalized-levenshtein",
            }),
        ).toBe(expected);
    });
});
