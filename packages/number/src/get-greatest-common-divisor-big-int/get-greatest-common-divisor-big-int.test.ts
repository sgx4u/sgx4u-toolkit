import { describe, expect, it } from "vitest";
import { getGreatestCommonDivisorBigInt } from "../index.js";

describe("getGreatestCommonDivisorBigInt", () => {
    it("covers the documented behavior", () => {
        expect(getGreatestCommonDivisorBigInt({ values: [12n, 18n] })).toBe(6n);
        expect(
            getGreatestCommonDivisorBigInt({ values: [4n] }),
        ).toBeUndefined();
    });
});

describe("getGreatestCommonDivisorBigInt scenarios", () => {
    it.each([
        {
            scenario: "a positive and a negative value",
            values: [12n, -18n],
            expected: 6n,
        },
        { scenario: "two negative values", values: [-12n, -18n], expected: 6n },
        { scenario: "two zeros", values: [0n, 0n], expected: 0n },
        { scenario: "zero and a value", values: [0n, -5n], expected: 5n },
        { scenario: "three values", values: [12n, 18n, 27n], expected: 3n },
        {
            scenario: "values beyond the safe range",
            values: [2n ** 80n, 2n ** 70n],
            expected: 2n ** 70n,
        },
        { scenario: "a single value", values: [12n], expected: undefined },
        { scenario: "no values", values: [], expected: undefined },
    ])("handles $scenario", ({ values, expected }) => {
        expect(getGreatestCommonDivisorBigInt({ values })).toBe(expected);
    });
});
