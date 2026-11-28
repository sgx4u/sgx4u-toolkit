import { describe, expect, it } from "vitest";
import { getGreatestCommonDivisor } from "../index.js";

describe("getGreatestCommonDivisor", () => {
    it("covers the documented behavior", () => {
        expect(getGreatestCommonDivisor({ values: [12, 18, 30] })).toBe(6);
        expect(getGreatestCommonDivisor({ values: [-8, 12] })).toBe(4);
        expect(getGreatestCommonDivisor({ values: [4] })).toBeUndefined();
        expect(getGreatestCommonDivisor({ values: [1.5, 3] })).toBeUndefined();
    });
});

describe("getGreatestCommonDivisor scenarios", () => {
    it.each([
        { scenario: "two positive integers", values: [12, 18], expected: 6 },
        {
            scenario: "a negative and a positive integer",
            values: [-12, 18],
            expected: 6,
        },
        { scenario: "two negative integers", values: [-12, -18], expected: 6 },
        { scenario: "zero and a number", values: [0, 5], expected: 5 },
        { scenario: "two zeros", values: [0, 0], expected: 0 },
        { scenario: "three integers", values: [12, 18, 27], expected: 3 },
        { scenario: "coprime integers", values: [8, 15], expected: 1 },
        { scenario: "a single value", values: [12], expected: undefined },
        { scenario: "no values", values: [], expected: undefined },
        { scenario: "a fraction", values: [1.5, 2], expected: undefined },
        { scenario: "NaN", values: [2, Number.NaN], expected: undefined },
        {
            scenario: "an integer beyond the safe range",
            values: [2 ** 53, 2],
            expected: undefined,
        },
    ])("handles $scenario", ({ values, expected }) => {
        expect(getGreatestCommonDivisor({ values })).toBe(expected);
    });
});
