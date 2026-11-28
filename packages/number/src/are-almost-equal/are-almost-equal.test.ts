import { describe, expect, it } from "vitest";
import { areAlmostEqual } from "../index.js";

describe("areAlmostEqual", () => {
    it("covers the documented behavior", () => {
        expect(
            areAlmostEqual({
                first: 0.1 + 0.2,
                second: 0.3,
                absoluteTolerance: 1e-10,
            }),
        ).toBe(true);
        expect(areAlmostEqual({ first: 1, second: 2 })).toBe(false);
        expect(areAlmostEqual({ first: -0, second: 0 })).toBe(true);
        expect(areAlmostEqual({ first: Number.NaN, second: 1 })).toBe(false);
    });
});

describe("areAlmostEqual in depth", () => {
    it("treats the classic 0.1 + 0.2 and 0.3 as equal with the default tolerance", () => {
        expect(areAlmostEqual({ first: 0.1 + 0.2, second: 0.3 })).toBe(true);
    });

    it.each([
        {
            scenario: "values one unit apart",
            first: 1,
            second: 2,
            options: {},
            expected: false,
        },
        {
            scenario: "values inside an absolute tolerance",
            first: 100,
            second: 100.5,
            options: { absoluteTolerance: 1 },
            expected: true,
        },
        {
            scenario: "values exactly at an absolute tolerance",
            first: 100,
            second: 101,
            options: { absoluteTolerance: 1 },
            expected: true,
        },
        {
            scenario: "values just outside an absolute tolerance",
            first: 100,
            second: 101.01,
            options: { absoluteTolerance: 1 },
            expected: false,
        },
        {
            scenario: "large values inside a relative tolerance",
            first: 1e9,
            second: 1e9 + 100,
            options: { relativeTolerance: 1e-6 },
            expected: true,
        },
        {
            scenario: "large values outside a relative tolerance",
            first: 1e9,
            second: 1e9 + 10000,
            options: { relativeTolerance: 1e-6 },
            expected: false,
        },
        {
            scenario: "zero and a tiny value with only a relative tolerance",
            first: 0,
            second: 1e-300,
            options: {},
            expected: false,
        },
        {
            scenario: "zero and a tiny value with an absolute tolerance",
            first: 0,
            second: 1e-300,
            options: { absoluteTolerance: 1e-200 },
            expected: true,
        },
        {
            scenario: "identical values",
            first: 5,
            second: 5,
            options: {},
            expected: true,
        },
        {
            scenario: "negative values that are close",
            first: -1,
            second: -1.0000000000000002,
            options: {},
            expected: true,
        },
    ])("compares $scenario", ({ first, second, options, expected }) => {
        expect(areAlmostEqual({ first, second, ...options })).toBe(expected);
        expect(
            areAlmostEqual({ first: second, second: first, ...options }),
        ).toBe(expected);
    });

    it.each([
        {
            scenario: "Infinity",
            first: Number.POSITIVE_INFINITY,
            second: Number.POSITIVE_INFINITY,
        },
        { scenario: "NaN", first: Number.NaN, second: Number.NaN },
    ])("is false for $scenario even against itself", ({ first, second }) => {
        expect(areAlmostEqual({ first, second })).toBe(false);
    });
});
