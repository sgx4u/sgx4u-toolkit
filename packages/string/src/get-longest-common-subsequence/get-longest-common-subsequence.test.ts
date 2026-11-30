import { describe, expect, it } from "vitest";
import { getLongestCommonSubsequence } from "./get-longest-common-subsequence.js";
describe("getLongestCommonSubsequence", () => {
    it("keeps a non-contiguous match", () => {
        expect(
            getLongestCommonSubsequence({ first: "abc", second: "ac" }),
        ).toBe("ac");
        expect(getLongestCommonSubsequence({ first: "", second: "" })).toBe("");
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(getLongestCommonSubsequence(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { first: "", second: "ace" },
            expected: "",
            scenario: "an empty string",
        },
        {
            input: { first: "👨‍👩‍👧", second: "ace" },
            expected: "",
            scenario: "a family emoji grapheme",
        },
        {
            input: { first: "e\u0301", second: "ace" },
            expected: "",
            scenario: "a combining mark",
        },
        {
            input: { first: "مرحبا", second: "ace" },
            expected: "",
            scenario: "Arabic text",
        },
        {
            input: { first: "你好", second: "ace" },
            expected: "",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(getLongestCommonSubsequence(input)).toEqual(expected);
    });
    it("throws when unit is unknown", () => {
        expect(() =>
            getLongestCommonSubsequence({
                first: "abcde",
                second: "ace",
                unit: "nope" as never,
            }),
        ).toThrow(RangeError);
    });
});

describe("getLongestCommonSubsequence with a non-string side", () => {
    it.each([
        { first: 5, second: "a", scenario: "a non-string first" },
        { first: "a", second: 5, scenario: "a non-string second" },
    ])("returns undefined for $scenario", ({ first, second }) => {
        expect(
            getLongestCommonSubsequence({ first, second } as never),
        ).toBeUndefined();
    });
});

describe("getLongestCommonSubsequence scoring paths", () => {
    it.each([
        {
            first: "a",
            second: "xa",
            expected: "a",
            scenario: "a match found by skipping the second string",
        },
        {
            first: "xa",
            second: "a",
            expected: "a",
            scenario: "a match found by skipping the first string",
        },
        {
            first: "AGGTAB",
            second: "GXTXAYB",
            expected: "GTAB",
            scenario: "a longer mixed case",
        },
    ])("finds $expected for $scenario", ({ first, second, expected }) => {
        expect(getLongestCommonSubsequence({ first, second })).toBe(expected);
    });
});

describe("getLongestCommonSubsequence results", () => {
    it.each([
        {
            first: "",
            second: "a",
            expected: "",
            scenario: "an empty first string",
        },
        {
            first: "abc",
            second: "ac",
            expected: "ac",
            scenario: "a subsequence that skips a letter",
        },
    ])('returns "$expected" for $scenario', ({ first, second, expected }) => {
        expect(getLongestCommonSubsequence({ first, second })).toBe(expected);
    });
});
