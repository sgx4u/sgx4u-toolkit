import { describe, expect, it } from "vitest";
import { wrapNumber } from "../index.js";

describe("wrapNumber", () => {
    it("covers the documented behavior", () => {
        expect(wrapNumber({ value: 370, lower: 0, upper: 360 })).toBe(10);
        expect(wrapNumber({ value: -10, lower: 0, upper: 360 })).toBe(350);
        expect(wrapNumber({ value: 0, lower: 0, upper: 5 })).toBe(0);
        expect(
            wrapNumber({ value: Number.NaN, lower: 0, upper: 1 }),
        ).toBeUndefined();
        expect(() => wrapNumber({ value: 1, lower: 1, upper: 1 })).toThrow(
            'wrapNumber: expected "lower" to be less than "upper", but received lower 1, upper 1.',
        );
    });
});

describe("wrapNumber in depth", () => {
    it.each([
        {
            scenario: "a value on the lower bound",
            value: 0,
            lower: 0,
            upper: 360,
            expected: 0,
        },
        {
            scenario: "a value on the upper bound, which wraps to the lower",
            value: 360,
            lower: 0,
            upper: 360,
            expected: 0,
        },
        {
            scenario: "several turns above",
            value: 725,
            lower: 0,
            upper: 360,
            expected: 5,
        },
        {
            scenario: "several turns below",
            value: -725,
            lower: 0,
            upper: 360,
            expected: 355,
        },
        {
            scenario: "a range that does not start at zero",
            value: 7,
            lower: 5,
            upper: 10,
            expected: 7,
        },
        {
            scenario: "a negative range",
            value: -1,
            lower: -5,
            upper: -2,
            expected: -4,
        },
        {
            scenario: "a fractional width",
            value: 1.25,
            lower: 0,
            upper: 1,
            expected: 0.25,
        },
        {
            scenario: "a cyclic index",
            value: -1,
            lower: 0,
            upper: 5,
            expected: 4,
        },
    ])("wraps $scenario", ({ value, lower, upper, expected }) => {
        expect(wrapNumber({ value, lower, upper })).toBe(expected);
    });

    it("returns a value that is always in [lower, upper)", () => {
        for (let value = -30; value <= 30; value += 1) {
            const wrapped = wrapNumber({ value, lower: 3, upper: 8 });

            expect(wrapped).toBeGreaterThanOrEqual(3);
            expect(wrapped).toBeLessThan(8);
        }
    });

    it.each([
        { scenario: "lower above upper", lower: 5, upper: 1 },
        { scenario: "a NaN bound", lower: Number.NaN, upper: 1 },
    ])("throws a RangeError for $scenario", ({ lower, upper }) => {
        expect(() => wrapNumber({ value: 1, lower, upper })).toThrow(
            RangeError,
        );
    });

    it("returns undefined for an infinite value", () => {
        expect(
            wrapNumber({ value: Number.POSITIVE_INFINITY, lower: 0, upper: 1 }),
        ).toBeUndefined();
    });

    it.each([
        {
            scenario: "an infinite upper bound",
            value: 5,
            lower: 0,
            upper: Number.POSITIVE_INFINITY,
        },
        {
            scenario: "an infinite lower bound",
            value: 1,
            lower: Number.NEGATIVE_INFINITY,
            upper: 0,
        },
        {
            scenario: "finite bounds whose difference overflows",
            value: 0,
            lower: -1e308,
            upper: 1e308,
        },
    ])("returns undefined for $scenario", ({ value, lower, upper }) => {
        expect(wrapNumber({ value, lower, upper })).toBeUndefined();
    });
});

describe("wrapNumber edge cases", () => {
    it.each([
        { scenario: "the lower bound", value: 0, expected: 0 },
        { scenario: "the upper bound", value: 360, expected: 0 },
        { scenario: "a value past the upper bound", value: 370, expected: 10 },
        { scenario: "a negative value", value: -10, expected: 350 },
        { scenario: "many turns away", value: 3645, expected: 45 },
        {
            scenario: "Infinity",
            value: Number.POSITIVE_INFINITY,
            expected: undefined,
        },
        { scenario: "NaN", value: Number.NaN, expected: undefined },
    ])("wraps $scenario into [0, 360)", ({ value, expected }) => {
        expect(wrapNumber({ value, lower: 0, upper: 360 })).toBe(expected);
    });

    it.each([
        { scenario: "equal bounds", lower: 5, upper: 5 },
        { scenario: "reversed bounds", lower: 5, upper: 1 },
        { scenario: "a NaN bound", lower: Number.NaN, upper: 1 },
    ])("throws a RangeError for $scenario", ({ lower, upper }) => {
        expect(() => wrapNumber({ value: 1, lower, upper })).toThrow(
            RangeError,
        );
    });
});

describe("wrapNumber at the upper edge after rounding", () => {
    it("returns the lower bound when the wrapped value rounds up to the upper bound", () => {
        expect(wrapNumber({ value: 1 - 1e-16, lower: 1, upper: 2 })).toBe(1);
    });
});
