import { describe, expect, it } from "vitest";
import { getJaroWinklerSimilarity } from "./get-jaro-winkler-similarity.js";
describe("getJaroWinklerSimilarity", () => {
    it("scores equal strings as 1", () => {
        expect(getJaroWinklerSimilarity({ first: "abc", second: "abc" })).toBe(
            1,
        );
        expect(getJaroWinklerSimilarity({ first: "", second: "" })).toBe(1);
        expect(
            getJaroWinklerSimilarity({ first: "abc", second: "xyz" }),
        ).toBeLessThan(1);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(getJaroWinklerSimilarity(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { first: "", second: "marhta" },
            expected: 0,
            scenario: "an empty string",
        },
        {
            input: { first: "👨‍👩‍👧", second: "marhta" },
            expected: 0,
            scenario: "a family emoji grapheme",
        },
        {
            input: { first: "e\u0301", second: "marhta" },
            expected: 0,
            scenario: "a combining mark",
        },
        {
            input: { first: "مرحبا", second: "marhta" },
            expected: 0,
            scenario: "Arabic text",
        },
        {
            input: { first: "你好", second: "marhta" },
            expected: 0,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(getJaroWinklerSimilarity(input)).toEqual(expected);
    });
});

describe("getJaroWinklerSimilarity with a non-string side", () => {
    it.each([
        { first: 5, second: "a", scenario: "a non-string first" },
        { first: "a", second: 5, scenario: "a non-string second" },
    ])("returns undefined for $scenario", ({ first, second }) => {
        expect(
            getJaroWinklerSimilarity({ first, second } as never),
        ).toBeUndefined();
    });
});

describe("getJaroWinklerSimilarity matches and transpositions", () => {
    it.each([
        {
            first: "",
            second: "a",
            expected: 0,
            scenario: "an empty string and a letter",
        },
        {
            first: "abc",
            second: "xyz",
            expected: 0,
            scenario: "strings with no match",
        },
        {
            first: "ab",
            second: "xb",
            expected: 2 / 3,
            scenario: "a match after an unmatched letter",
        },
        {
            first: "MARTHA",
            second: "MARHTA",
            expected: 0.9611,
            scenario: "a transposition with a shared prefix",
        },
    ])("scores $scenario", ({ first, second, expected }) => {
        expect(getJaroWinklerSimilarity({ first, second })).toBeCloseTo(
            expected,
            4,
        );
    });
});

describe("getJaroWinklerSimilarity transposed letters", () => {
    it("scores a transposition above 0.9 when the prefix matches", () => {
        expect(
            getJaroWinklerSimilarity({ first: "martha", second: "marhta" }),
        ).toBeGreaterThan(0.9);
    });
});
