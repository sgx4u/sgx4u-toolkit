import { describe, expect, it } from "vitest";
import { floorNumber } from "../index.js";

describe("floorNumber", () => {
    it("covers the documented behavior", () => {
        expect(floorNumber({ value: 1.8 })).toBe(1);
        expect(floorNumber({ value: -1.2 })).toBe(-2);
    });
});

describe("floorNumber in depth", () => {
    it.each([
        {
            scenario: "a positive fraction",
            value: 1.8,
            precision: undefined,
            expected: 1,
        },
        {
            scenario: "a negative fraction",
            value: -1.2,
            precision: undefined,
            expected: -2,
        },
        { scenario: "an integer", value: 3, precision: undefined, expected: 3 },
        {
            scenario: "two decimal places",
            value: 1.239,
            precision: 2,
            expected: 1.23,
        },
        {
            scenario: "two decimal places for a negative value",
            value: -1.231,
            precision: 2,
            expected: -1.24,
        },
        { scenario: "tens", value: 1239, precision: -1, expected: 1230 },
        {
            scenario: "hundreds for a negative value",
            value: -1201,
            precision: -2,
            expected: -1300,
        },
        {
            scenario: "a value that is already at the precision",
            value: 1.5,
            precision: 1,
            expected: 1.5,
        },
    ])("rounds $scenario down", ({ value, precision, expected }) => {
        expect(
            floorNumber({
                value,
                ...(precision === undefined ? {} : { precision }),
            }),
        ).toBe(expected);
    });

    it.each([
        { scenario: "a fractional precision", precision: 0.5 },
        { scenario: "a precision above 308", precision: 400 },
    ])("throws a RangeError for $scenario", ({ precision }) => {
        expect(() => floorNumber({ value: 1, precision })).toThrow(RangeError);
    });

    it("returns undefined for NaN", () => {
        expect(floorNumber({ value: Number.NaN })).toBeUndefined();
    });
});
