import { describe, expect, it } from "vitest";
import { getPercentageChange } from "../index.js";

describe("getPercentageChange", () => {
    it("covers the documented behavior", () => {
        expect(getPercentageChange({ from: 50, to: 75 })).toBe(50);
        expect(getPercentageChange({ from: 0, to: 1 })).toBeUndefined();
    });
});

describe("getPercentageChange in depth", () => {
    it.each([
        { scenario: "an increase", from: 50, to: 75, expected: 50 },
        { scenario: "a decrease", from: 200, to: 150, expected: -25 },
        { scenario: "no change", from: 10, to: 10, expected: 0 },
        { scenario: "doubling", from: 10, to: 20, expected: 100 },
        { scenario: "dropping to zero", from: 10, to: 0, expected: -100 },
        {
            scenario: "a negative starting value",
            from: -50,
            to: -25,
            expected: -50,
        },
        {
            scenario: "a decimal change without float drift",
            from: 0.1,
            to: 0.3,
            expected: 200,
        },
    ])("returns $scenario", ({ from, to, expected }) => {
        expect(getPercentageChange({ from, to })).toBe(expected);
    });

    it.each([
        { scenario: "a starting value of -0", from: -0, to: 5 },
        { scenario: "a NaN target", from: 1, to: Number.NaN },
        {
            scenario: "an infinite start",
            from: Number.POSITIVE_INFINITY,
            to: 1,
        },
    ])("returns undefined for $scenario", ({ from, to }) => {
        expect(getPercentageChange({ from, to })).toBeUndefined();
    });
});

describe("getPercentageChange with overflowing arithmetic", () => {
    it.each([
        {
            scenario: "a difference that overflows a double",
            from: -1.7e308,
            to: 1.7e308,
        },
        {
            scenario: "a scaled difference that overflows a double",
            from: 1,
            to: 1e308,
        },
        { scenario: "a zero starting value", from: 0, to: 5 },
        { scenario: "a NaN ending value", from: 5, to: Number.NaN },
        {
            scenario: "an infinite starting value",
            from: Number.POSITIVE_INFINITY,
            to: 5,
        },
    ])("returns undefined for $scenario", ({ from, to }) => {
        expect(getPercentageChange({ from, to })).toBeUndefined();
    });
});

describe("getPercentageChange for a decrease", () => {
    it("returns a negative percentage when the value falls", () => {
        expect(getPercentageChange({ from: 80, to: 40 })).toBe(-50);
    });
});
