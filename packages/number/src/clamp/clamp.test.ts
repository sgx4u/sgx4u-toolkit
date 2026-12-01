import { describe, expect, it } from "vitest";
import { assert, double, property } from "fast-check";
import { clamp } from "../index.js";

describe("clamp", () => {
    it("covers the documented behavior", () => {
        expect(clamp({ value: 5, lower: 0, upper: 3 })).toBe(3);
        expect(clamp({ value: -2, lower: 0, upper: 3 })).toBe(0);
        expect(clamp({ value: 1, lower: 0, upper: 3 })).toBe(1);
        expect(Object.is(clamp({ value: -4, lower: -0, upper: 1 }), -0)).toBe(
            true,
        );
        expect(Object.is(clamp({ value: -0, lower: -1, upper: 1 }), -0)).toBe(
            true,
        );
        expect(
            clamp({ value: Number.NaN, lower: 0, upper: 1 }),
        ).toBeUndefined();
        expect(() => clamp({ value: 1, lower: 2, upper: 1 })).toThrow(
            'clamp: expected "lower" not to be greater than "upper", but received lower 2, upper 1.',
        );
        assert(
            property(
                double({
                    min: -1000,
                    max: 1000,
                    noNaN: true,
                    noDefaultInfinity: true,
                }),
                double({
                    min: -1000,
                    max: 1000,
                    noNaN: true,
                    noDefaultInfinity: true,
                }),
                double({
                    min: -1000,
                    max: 1000,
                    noNaN: true,
                    noDefaultInfinity: true,
                }),
                (value, first, second) => {
                    const lower = Math.min(first, second);
                    const upper = Math.max(first, second);
                    const clamped = clamp({ value, lower, upper });
                    expect(clamped).toBeGreaterThanOrEqual(lower);
                    expect(clamped).toBeLessThanOrEqual(upper);
                },
            ),
            { numRuns: 40, seed: 20_261_130 },
        );
    });
});

describe("clamp in depth", () => {
    it.each([
        {
            scenario: "a value below the range",
            value: -5,
            lower: 0,
            upper: 10,
            expected: 0,
        },
        {
            scenario: "a value above the range",
            value: 15,
            lower: 0,
            upper: 10,
            expected: 10,
        },
        {
            scenario: "a value on the lower bound",
            value: 0,
            lower: 0,
            upper: 10,
            expected: 0,
        },
        {
            scenario: "a value on the upper bound",
            value: 10,
            lower: 0,
            upper: 10,
            expected: 10,
        },
        {
            scenario: "a value inside the range",
            value: 5.5,
            lower: 0,
            upper: 10,
            expected: 5.5,
        },
        {
            scenario: "equal bounds",
            value: 99,
            lower: 4,
            upper: 4,
            expected: 4,
        },
        {
            scenario: "a negative range",
            value: -50,
            lower: -20,
            upper: -10,
            expected: -20,
        },
        {
            scenario: "the largest safe integer",
            value: Number.MAX_SAFE_INTEGER,
            lower: 0,
            upper: 100,
            expected: 100,
        },
    ])("clamps $scenario", ({ value, lower, upper, expected }) => {
        expect(clamp({ value, lower, upper })).toBe(expected);
    });

    it.each([
        {
            scenario: "Infinity",
            value: Number.POSITIVE_INFINITY,
            lower: 0,
            upper: 1,
        },
        {
            scenario: "an infinite bound",
            value: 1,
            lower: 0,
            upper: Number.POSITIVE_INFINITY,
        },
        { scenario: "a NaN bound", value: 1, lower: Number.NaN, upper: 2 },
    ])("returns undefined for $scenario", ({ value, lower, upper }) => {
        expect(clamp({ value, lower, upper })).toBeUndefined();
    });
});
