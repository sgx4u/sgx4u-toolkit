import { describe, expect, it } from "vitest";
import { getMinimum } from "../index.js";

describe("getMinimum", () => {
    it("covers the documented behavior", () => {
        expect(getMinimum([3, 1, 2])).toBe(1);
        expect(getMinimum([])).toBeUndefined();
        expect(getMinimum([1, Number.NaN])).toBeUndefined();
        expect(Object.is(getMinimum([0, -0]), -0)).toBe(true);
    });
});

describe("getMinimum edge cases", () => {
    it.each([
        {
            scenario: "zero followed by negative zero",
            values: [0, -0],
            expected: -0,
        },
        { scenario: "only positive zero", values: [0], expected: 0 },
        { scenario: "all negative values", values: [-5, -2, -9], expected: -9 },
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
        expect(getMinimum(values)).toBe(expected);
    });
});

describe("getMinimum edge cases", () => {
    it.each([
        {
            scenario: "zero followed by negative zero",
            values: [0, -0],
            expected: -0,
        },
        { scenario: "only positive zero", values: [0], expected: 0 },
        { scenario: "all negative values", values: [-5, -2, -9], expected: -9 },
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
        expect(getMinimum(values)).toBe(expected);
    });
});
