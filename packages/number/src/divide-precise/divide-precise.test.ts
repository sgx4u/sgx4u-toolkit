import { describe, expect, it } from "vitest";
import { dividePrecise } from "../index.js";

describe("dividePrecise", () => {
    it("covers the documented behavior", () => {
        expect(dividePrecise({ first: 1, second: 2 })).toBe(0.5);
        expect(dividePrecise({ first: 0.3, second: 0.1 })).toBe(3);
        expect(dividePrecise({ first: 1, second: 0 })).toBeUndefined();
        expect(dividePrecise({ first: 1, second: -0 })).toBeUndefined();
    });
});

describe("dividePrecise in depth", () => {
    it.each([
        { scenario: "an exact quotient", first: 10, second: 4, expected: 2.5 },
        {
            scenario: "decimals that float division gets wrong",
            first: 0.3,
            second: 0.1,
            expected: 3,
        },
        {
            scenario: "a repeating third, cut at 15 digits",
            first: 1,
            second: 3,
            expected: 0.333333333333333,
        },
        {
            scenario: "a repeating two thirds, rounded away from zero",
            first: 2,
            second: 3,
            expected: 0.666666666666667,
        },
        {
            scenario: "a negative repeating third",
            first: -1,
            second: 3,
            expected: -0.333333333333333,
        },
        { scenario: "a negative divisor", first: 9, second: -3, expected: -3 },
        {
            scenario: "zero divided by a number",
            first: 0,
            second: 5,
            expected: 0,
        },
        { scenario: "dividing by one", first: 7.5, second: 1, expected: 7.5 },
    ])("divides $scenario", ({ first, second, expected }) => {
        expect(dividePrecise({ first, second })).toBe(expected);
    });

    it.each([
        { scenario: "NaN", first: Number.NaN, second: 1 },
        { scenario: "Infinity", first: Number.POSITIVE_INFINITY, second: 2 },
        { scenario: "zero divided by zero", first: 0, second: 0 },
    ])("returns undefined for $scenario", ({ first, second }) => {
        expect(dividePrecise({ first, second })).toBeUndefined();
    });
});

describe("dividePrecise zero divisors", () => {
    it.each([
        { scenario: "one divided by two", first: 1, second: 2, expected: 0.5 },
        {
            scenario: "a positive zero divisor",
            first: 1,
            second: 0,
            expected: undefined,
        },
        {
            scenario: "a negative zero divisor",
            first: 1,
            second: -0,
            expected: undefined,
        },
    ])("handles $scenario", ({ first, second, expected }) => {
        expect(dividePrecise({ first, second })).toBe(expected);
    });
});
