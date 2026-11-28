import { describe, expect, it } from "vitest";
import { getMaximum } from "../index.js";

describe("getMaximum", () => {
    it("covers the documented behavior", () => {
        expect(getMaximum([3, 1, 2])).toBe(3);
        expect(getMaximum([])).toBeUndefined();
        expect(getMaximum([Number.POSITIVE_INFINITY])).toBeUndefined();
        expect(Object.is(getMaximum([-0, 0]), 0)).toBe(true);
        expect(Object.is(getMaximum([0, -0]), 0)).toBe(true);
    });
});

describe("getMaximum edge cases", () => {
    it.each([
        {
            scenario: "a negative zero followed by zero",
            values: [-0, 0],
            expected: 0,
        },
        { scenario: "only negative zero", values: [-0], expected: -0 },
        { scenario: "all negative values", values: [-5, -2, -9], expected: -2 },
        {
            scenario: "a non-finite value after the first",
            values: [1, Number.NaN],
            expected: undefined,
        },
        {
            scenario: "a non-finite first value",
            values: [Number.NaN, 1],
            expected: undefined,
        },
    ])("handles $scenario", ({ values, expected }) => {
        expect(getMaximum(values)).toBe(expected);
    });

    it("does not mutate the input", () => {
        const values = [3, 1, 2];
        getMaximum(values);

        expect(values).toEqual([3, 1, 2]);
    });
});

describe("getMaximum edge cases", () => {
    it.each([
        {
            scenario: "a negative zero followed by zero",
            values: [-0, 0],
            expected: 0,
        },
        { scenario: "only negative zero", values: [-0], expected: -0 },
        { scenario: "all negative values", values: [-5, -2, -9], expected: -2 },
        {
            scenario: "a non-finite value after the first",
            values: [1, Number.NaN],
            expected: undefined,
        },
        {
            scenario: "a non-finite first value",
            values: [Number.NaN, 1],
            expected: undefined,
        },
    ])("handles $scenario", ({ values, expected }) => {
        expect(getMaximum(values)).toBe(expected);
    });

    it("does not mutate the input", () => {
        const values = [3, 1, 2];
        getMaximum(values);

        expect(values).toEqual([3, 1, 2]);
    });
});
