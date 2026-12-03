import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { splitIntoUnits } from "../utils/units.util.js";
import { getLevenshteinDistance } from "./get-levenshtein-distance.js";

describe("getLevenshteinDistance", () => {
    it("counts grapheme edits and rejects a non-string", () => {
        expect(getLevenshteinDistance({ first: "cat", second: "cut" })).toBe(1);
        expect(getLevenshteinDistance({ first: "ab", second: "ba" })).toBe(2);
        expect(getLevenshteinDistance({ first: "", second: "" })).toBe(0);
        expect(
            getLevenshteinDistance({
                first: 1 as unknown as string,
                second: "a",
            }),
        ).toBeUndefined();
    });

    it("is 0 exactly when the grapheme units are equal", () => {
        fc.assert(
            fc.property(
                fc.string({ maxLength: 12 }),
                fc.string({ maxLength: 12 }),
                (first, second) => {
                    const distance = getLevenshteinDistance({ first, second });
                    const left = splitIntoUnits({
                        value: first,
                        unit: "grapheme",
                    });
                    const right = splitIntoUnits({
                        value: second,
                        unit: "grapheme",
                    });
                    const same =
                        left.length === right.length &&
                        left.every((unit, index) => unit === right[index]);
                    expect(distance === 0).toBe(same);
                },
            ),
            { numRuns: 25, seed: 20_261_130 },
        );
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(getLevenshteinDistance(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { first: "", second: "cut" },
            expected: 3,
            scenario: "an empty string",
        },
        {
            input: { first: "👨‍👩‍👧", second: "cut" },
            expected: 3,
            scenario: "a family emoji grapheme",
        },
        {
            input: { first: "e\u0301", second: "cut" },
            expected: 3,
            scenario: "a combining mark",
        },
        {
            input: { first: "مرحبا", second: "cut" },
            expected: 5,
            scenario: "Arabic text",
        },
        {
            input: { first: "你好", second: "cut" },
            expected: 3,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(getLevenshteinDistance(input)).toEqual(expected);
    });
    it("throws when unit is unknown", () => {
        expect(() =>
            getLevenshteinDistance({
                first: "cat",
                second: "cut",
                unit: "nope" as never,
            }),
        ).toThrow(RangeError);
    });
});

describe("getLevenshteinDistance empty and mixed edits", () => {
    it.each([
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
            first: "kitten",
            second: "sitting",
            expected: 3,
            scenario: "a substitution and two insertions",
        },
    ])("measures $scenario", ({ first, second, expected }) => {
        expect(getLevenshteinDistance({ first, second })).toBe(expected);
    });
});

describe("getLevenshteinDistance lengths", () => {
    it.each([
        {
            first: "kitten",
            second: "sitting",
            expected: 3,
            scenario: "substitutions and an insertion",
        },
        {
            first: "",
            second: "abc",
            expected: 3,
            scenario: "an empty first string",
        },
    ])(
        "counts $expected edits for $scenario",
        ({ first, second, expected }) => {
            expect(getLevenshteinDistance({ first, second })).toBe(expected);
        },
    );
});

describe("getLevenshteinDistance shared ends", () => {
    it("returns 0 quickly for two equal long strings", () => {
        const value = "ab".repeat(25_000);
        expect(
            getLevenshteinDistance({
                first: value,
                second: value,
                unit: "codeUnit",
            }),
        ).toBe(0);
    });

    it("counts only the edits between a long shared prefix and suffix", () => {
        const edge = "x".repeat(25_000);
        expect(
            getLevenshteinDistance({
                first: `${edge}kitten${edge}`,
                second: `${edge}sitting${edge}`,
                unit: "codeUnit",
            }),
        ).toBe(3);
    });
});
