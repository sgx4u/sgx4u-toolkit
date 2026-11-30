import { describe, expect, it } from "vitest";
import { assert, integer, property } from "fast-check";
import { addPrecise, subtractPrecise } from "../index.js";

describe("addPrecise", () => {
    it("covers the documented behavior", () => {
        expect(addPrecise({ first: 0.1, second: 0.2 })).toBe(0.3);
        expect(addPrecise({ first: Number.NaN, second: 1 })).toBeUndefined();
        assert(
            property(
                integer({ min: -1000, max: 1000 }),
                integer({ min: -1000, max: 1000 }),
                (first, second) => {
                    const start = first / 10;
                    const added = addPrecise({
                        first: start,
                        second: second / 10,
                    });
                    expect(added).toBeDefined();
                    expect(
                        subtractPrecise({
                            first: added ?? 0,
                            second: second / 10,
                        }),
                    ).toBe(start);
                },
            ),
            { numRuns: 40, seed: 20_261_130 },
        );
    });
});

describe("addPrecise in depth", () => {
    it.each([
        {
            scenario: "two decimals that float addition gets wrong",
            first: 0.1,
            second: 0.2,
            expected: 0.3,
        },
        {
            scenario: "two negative decimals",
            first: -0.1,
            second: -0.2,
            expected: -0.3,
        },
        {
            scenario: "a decimal that rounds up in floats",
            first: 0.7,
            second: 0.1,
            expected: 0.8,
        },
        {
            scenario: "very small values",
            first: 1e-10,
            second: 2e-10,
            expected: 3e-10,
        },
        { scenario: "values that cancel", first: 1, second: -1, expected: 0 },
        { scenario: "two zeros", first: 0, second: 0, expected: 0 },
        {
            scenario: "a large value with a fraction",
            first: 123456789.123,
            second: 0.877,
            expected: 123456790,
        },
        { scenario: "integers", first: 2, second: 3, expected: 5 },
    ])("adds $scenario", ({ first, second, expected }) => {
        expect(addPrecise({ first, second })).toBe(expected);
        expect(addPrecise({ first: second, second: first })).toBe(expected);
    });

    it.each([
        { scenario: "NaN first", first: Number.NaN, second: 1 },
        { scenario: "NaN second", first: 1, second: Number.NaN },
        { scenario: "Infinity", first: Number.POSITIVE_INFINITY, second: 1 },
        {
            scenario: "negative Infinity",
            first: 1,
            second: Number.NEGATIVE_INFINITY,
        },
    ])("returns undefined for $scenario", ({ first, second }) => {
        expect(addPrecise({ first, second })).toBeUndefined();
    });
});

describe("addPrecise decimal arithmetic", () => {
    it("adds 0.1 and 0.2 to exactly 0.3", () => {
        expect(addPrecise({ first: 0.1, second: 0.2 })).toBe(0.3);
    });
});
