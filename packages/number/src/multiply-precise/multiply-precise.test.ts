import { describe, expect, it } from "vitest";
import { multiplyPrecise } from "../index.js";

describe("multiplyPrecise", () => {
    it("covers the documented behavior", () => {
        expect(multiplyPrecise({ first: 0.1, second: 0.2 })).toBe(0.02);
    });
});

describe("multiplyPrecise in depth", () => {
    it.each([
        {
            scenario: "decimals that float multiplication gets wrong",
            first: 0.1,
            second: 3,
            expected: 0.3,
        },
        {
            scenario: "a negative decimal",
            first: -0.1,
            second: 0.2,
            expected: -0.02,
        },
        { scenario: "two negatives", first: -1.5, second: -2, expected: 3 },
        {
            scenario: "a square of a decimal",
            first: 1.1,
            second: 1.1,
            expected: 1.21,
        },
        {
            scenario: "a price and a quantity",
            first: 19.99,
            second: 3,
            expected: 59.97,
        },
        { scenario: "zero", first: 0, second: 5.5, expected: 0 },
        { scenario: "one", first: 1, second: 7.25, expected: 7.25 },
    ])("multiplies $scenario", ({ first, second, expected }) => {
        expect(multiplyPrecise({ first, second })).toBe(expected);
        expect(multiplyPrecise({ first: second, second: first })).toBe(
            expected,
        );
    });

    it.each([
        { scenario: "NaN", first: Number.NaN, second: 1 },
        { scenario: "Infinity", first: Number.POSITIVE_INFINITY, second: 2 },
    ])("returns undefined for $scenario", ({ first, second }) => {
        expect(multiplyPrecise({ first, second })).toBeUndefined();
    });
});

describe("multiplyPrecise decimal arithmetic", () => {
    it("multiplies 0.1 and 0.2 to exactly 0.02", () => {
        expect(multiplyPrecise({ first: 0.1, second: 0.2 })).toBe(0.02);
    });
});
