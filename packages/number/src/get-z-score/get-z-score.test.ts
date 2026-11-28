import { describe, expect, it } from "vitest";
import { getZScore } from "../index.js";

describe("getZScore", () => {
    it("covers the documented behavior", () => {
        expect(getZScore({ value: 2, mean: 0, standardDeviation: 1 })).toBe(2);
        expect(getZScore({ value: 2, values: [1, 2, 3] })).toEqual(
            expect.any(Number),
        );
        expect(
            getZScore({ value: 1, mean: 1, standardDeviation: 0 }),
        ).toBeUndefined();
        expect(getZScore({ value: 1 })).toBeUndefined();
    });
});

describe("getZScore edge cases", () => {
    it.each([
        {
            scenario: "a non-finite value",
            parameters: { value: Number.NaN, mean: 0, standardDeviation: 1 },
        },
        {
            scenario: "a zero standard deviation",
            parameters: { value: 1, mean: 0, standardDeviation: 0 },
        },
        {
            scenario: "a missing mean",
            parameters: { value: 1, standardDeviation: 1 },
        },
        {
            scenario: "a missing standard deviation",
            parameters: { value: 1, mean: 0 },
        },
        {
            scenario: "an infinite mean",
            parameters: {
                value: 1,
                mean: Number.POSITIVE_INFINITY,
                standardDeviation: 1,
            },
        },
        {
            scenario: "an infinite standard deviation",
            parameters: {
                value: 1,
                mean: 0,
                standardDeviation: Number.POSITIVE_INFINITY,
            },
        },
        {
            scenario: "an empty values list",
            parameters: { value: 1, values: [] },
        },
    ])("returns undefined for $scenario", ({ parameters }) => {
        expect(getZScore(parameters)).toBeUndefined();
    });

    it("derives the mean and sample deviation from values", () => {
        expect(getZScore({ value: 3, values: [1, 2, 3] })).toBeCloseTo(1);
    });

    it("uses the population deviation when sample is false", () => {
        expect(
            getZScore({ value: 3, values: [1, 2, 3], sample: false }),
        ).toBeCloseTo(1 / Math.sqrt(2 / 3));
    });

    it("prefers values over a supplied mean and deviation", () => {
        expect(
            getZScore({
                value: 2,
                values: [1, 2, 3],
                mean: 100,
                standardDeviation: 1,
            }),
        ).toBe(0);
    });
});

describe("getZScore edge cases", () => {
    it.each([
        {
            scenario: "a non-finite value",
            parameters: { value: Number.NaN, mean: 0, standardDeviation: 1 },
        },
        {
            scenario: "a zero standard deviation",
            parameters: { value: 1, mean: 0, standardDeviation: 0 },
        },
        {
            scenario: "a missing mean",
            parameters: { value: 1, standardDeviation: 1 },
        },
        {
            scenario: "a missing standard deviation",
            parameters: { value: 1, mean: 0 },
        },
        {
            scenario: "an infinite mean",
            parameters: {
                value: 1,
                mean: Number.POSITIVE_INFINITY,
                standardDeviation: 1,
            },
        },
        {
            scenario: "an infinite standard deviation",
            parameters: {
                value: 1,
                mean: 0,
                standardDeviation: Number.POSITIVE_INFINITY,
            },
        },
        {
            scenario: "an empty values list",
            parameters: { value: 1, values: [] },
        },
    ])("returns undefined for $scenario", ({ parameters }) => {
        expect(getZScore(parameters)).toBeUndefined();
    });

    it("derives the mean and sample deviation from values", () => {
        expect(getZScore({ value: 3, values: [1, 2, 3] })).toBeCloseTo(1);
    });

    it("uses the population deviation when sample is false", () => {
        expect(
            getZScore({ value: 3, values: [1, 2, 3], sample: false }),
        ).toBeCloseTo(1 / Math.sqrt(2 / 3));
    });

    it("prefers values over a supplied mean and deviation", () => {
        expect(
            getZScore({
                value: 2,
                values: [1, 2, 3],
                mean: 100,
                standardDeviation: 1,
            }),
        ).toBe(0);
    });
});
