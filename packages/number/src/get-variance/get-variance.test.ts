import { describe, expect, it } from "vitest";
import { getVariance } from "../index.js";

describe("getVariance", () => {
    it("covers the documented behavior", () => {
        expect(getVariance({ values: [1, 2, 3], sample: false })).toBeCloseTo(
            2 / 3,
        );
        expect(getVariance({ values: [1] })).toBeUndefined();
        expect(getVariance({ values: [2], sample: false })).toBe(0);
        expect(getVariance({ values: [] })).toBeUndefined();
    });
});

describe("getVariance edge cases", () => {
    it.each([
        { scenario: "an empty list", values: [], sample: false },
        { scenario: "an empty sample", values: [], sample: true },
        { scenario: "one value as a sample", values: [4], sample: true },
        {
            scenario: "a non-finite value",
            values: [1, Number.NaN, 3],
            sample: false,
        },
    ])("returns undefined for $scenario", ({ values, sample }) => {
        expect(getVariance({ values, sample })).toBeUndefined();
    });

    it("returns zero for one value as a population", () => {
        expect(getVariance({ values: [4], sample: false })).toBe(0);
    });

    it("defaults to the sample variance", () => {
        expect(getVariance({ values: [1, 2, 3] })).toBeCloseTo(1);
    });
});

describe("getVariance edge cases", () => {
    it.each([
        { scenario: "an empty list", values: [], sample: false },
        { scenario: "an empty sample", values: [], sample: true },
        { scenario: "one value as a sample", values: [4], sample: true },
        {
            scenario: "a non-finite value",
            values: [1, Number.NaN, 3],
            sample: false,
        },
    ])("returns undefined for $scenario", ({ values, sample }) => {
        expect(getVariance({ values, sample })).toBeUndefined();
    });

    it("returns zero for one value as a population", () => {
        expect(getVariance({ values: [4], sample: false })).toBe(0);
    });

    it("defaults to the sample variance", () => {
        expect(getVariance({ values: [1, 2, 3] })).toBeCloseTo(1);
    });
});

describe("getVariance with overflowing arithmetic", () => {
    it.each([
        {
            scenario: "a sum that overflows a double",
            values: [1.7e308, 1.7e308],
        },
        {
            scenario: "squared deviations that overflow a double",
            values: [1e200, -1e200],
        },
        { scenario: "a NaN value", values: [1, Number.NaN] },
    ])("returns undefined for $scenario", ({ values }) => {
        expect(getVariance({ values })).toBeUndefined();
    });
});
