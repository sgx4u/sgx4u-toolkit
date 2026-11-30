import { describe, expect, it } from "vitest";
import { getHammingDistance } from "./get-hamming-distance.js";
describe("getHammingDistance", () => {
    it("measures the pair", () => {
        expect(getHammingDistance({ first: "kitten", second: "kitten" })).toBe(
            0,
        );
        expect(
            getHammingDistance({ first: 1 as unknown as string, second: "a" }),
        ).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(getHammingDistance(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { first: "", second: "kat" },
            expected: undefined,
            scenario: "an empty string",
        },
        {
            input: { first: "👨‍👩‍👧", second: "kat" },
            expected: undefined,
            scenario: "a family emoji grapheme",
        },
        {
            input: { first: "e\u0301", second: "kat" },
            expected: undefined,
            scenario: "a combining mark",
        },
        {
            input: { first: "مرحبا", second: "kat" },
            expected: undefined,
            scenario: "Arabic text",
        },
        {
            input: { first: "你好", second: "kat" },
            expected: undefined,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(getHammingDistance(input)).toEqual(expected);
    });
    it("throws when unit is unknown", () => {
        expect(() =>
            getHammingDistance({
                first: "kar",
                second: "kat",
                unit: "nope" as never,
            }),
        ).toThrow(RangeError);
    });
});

describe("getHammingDistance differing positions", () => {
    it.each([
        {
            first: "ab",
            second: "ac",
            expected: 1,
            scenario: "one different position",
        },
        {
            first: "karolin",
            second: "kathrin",
            expected: 3,
            scenario: "three different positions",
        },
    ])("counts $scenario", ({ first, second, expected }) => {
        expect(getHammingDistance({ first, second })).toBe(expected);
    });

    it("returns undefined when the lengths differ", () => {
        expect(
            getHammingDistance({ first: "ab", second: "abc" }),
        ).toBeUndefined();
    });
});

describe("getHammingDistance lengths", () => {
    it.each([
        { first: "abc", second: "abc", expected: 0, scenario: "equal strings" },
        {
            first: "abc",
            second: "ab",
            expected: undefined,
            scenario: "strings of different length",
        },
    ])("returns $expected for $scenario", ({ first, second, expected }) => {
        expect(getHammingDistance({ first, second })).toBe(expected);
    });
});
