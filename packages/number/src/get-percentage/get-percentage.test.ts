import { describe, expect, it } from "vitest";
import { getPercentage } from "../index.js";

describe("getPercentage", () => {
    it("covers the documented behavior", () => {
        expect(getPercentage({ part: 1, whole: 4 })).toBe(25);
        expect(getPercentage({ part: 1, whole: 0 })).toBeUndefined();
    });
});

describe("getPercentage in depth", () => {
    it.each([
        { scenario: "a quarter", part: 1, whole: 4, expected: 25 },
        { scenario: "the whole", part: 8, whole: 8, expected: 100 },
        { scenario: "zero of something", part: 0, whole: 10, expected: 0 },
        { scenario: "more than the whole", part: 15, whole: 10, expected: 150 },
        { scenario: "a negative part", part: -5, whole: 20, expected: -25 },
        { scenario: "a negative whole", part: 5, whole: -20, expected: -25 },
        {
            scenario: "a decimal share without float drift",
            part: 0.3,
            whole: 1.2,
            expected: 25,
        },
        {
            scenario: "a repeating share",
            part: 1,
            whole: 3,
            expected: 33.333333333333336,
        },
    ])("returns $scenario", ({ part, whole, expected }) => {
        expect(getPercentage({ part, whole })).toBeCloseTo(expected, 12);
    });

    it.each([
        { scenario: "a whole of -0", part: 1, whole: -0 },
        { scenario: "a NaN part", part: Number.NaN, whole: 4 },
        {
            scenario: "an infinite whole",
            part: 1,
            whole: Number.POSITIVE_INFINITY,
        },
    ])("returns undefined for $scenario", ({ part, whole }) => {
        expect(getPercentage({ part, whole })).toBeUndefined();
    });
});
