import { describe, expect, it } from "vitest";
import { ceilNumber } from "../index.js";

describe("ceilNumber", () => {
    it("covers the documented behavior", () => {
        expect(ceilNumber({ value: 1.2 })).toBe(2);
        expect(ceilNumber({ value: -1.2 })).toBe(-1);
        expect(ceilNumber({ value: Number.NaN })).toBeUndefined();
    });
});

describe("ceilNumber in depth", () => {
    it.each([
        {
            scenario: "a positive fraction",
            value: 1.2,
            precision: undefined,
            expected: 2,
        },
        {
            scenario: "a negative fraction",
            value: -1.8,
            precision: undefined,
            expected: -1,
        },
        { scenario: "an integer", value: 3, precision: undefined, expected: 3 },
        {
            scenario: "two decimal places",
            value: 1.231,
            precision: 2,
            expected: 1.24,
        },
        {
            scenario: "two decimal places for a negative value",
            value: -1.239,
            precision: 2,
            expected: -1.23,
        },
        { scenario: "tens", value: 1231, precision: -1, expected: 1240 },
        { scenario: "hundreds", value: 1201, precision: -2, expected: 1300 },
        {
            scenario: "a value that is already at the precision",
            value: 1.2,
            precision: 1,
            expected: 1.2,
        },
    ])("rounds $scenario up", ({ value, precision, expected }) => {
        expect(
            ceilNumber({
                value,
                ...(precision === undefined ? {} : { precision }),
            }),
        ).toBe(expected);
    });

    it.each([
        { scenario: "a fractional precision", precision: 1.5 },
        { scenario: "a precision above 308", precision: 309 },
        { scenario: "a precision below -308", precision: -309 },
    ])("throws a RangeError for $scenario", ({ precision }) => {
        expect(() => ceilNumber({ value: 1, precision })).toThrow(RangeError);
    });

    it("returns undefined for Infinity", () => {
        expect(ceilNumber({ value: Number.POSITIVE_INFINITY })).toBeUndefined();
    });
});
