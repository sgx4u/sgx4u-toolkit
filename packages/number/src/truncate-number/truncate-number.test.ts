import { describe, expect, it } from "vitest";
import { truncateNumber } from "../index.js";

describe("truncateNumber", () => {
    it("covers the documented behavior", () => {
        expect(truncateNumber({ value: -1.8 })).toBe(-1);
        expect(truncateNumber({ value: 1.8 })).toBe(1);
        expect(Object.is(truncateNumber({ value: -0.2 }), -0)).toBe(true);
    });
});

describe("truncateNumber in depth", () => {
    it.each([
        {
            scenario: "a positive fraction",
            value: 1.9,
            precision: undefined,
            expected: 1,
        },
        {
            scenario: "a negative fraction",
            value: -1.9,
            precision: undefined,
            expected: -1,
        },
        {
            scenario: "two decimal places",
            value: 1.239,
            precision: 2,
            expected: 1.23,
        },
        {
            scenario: "two decimal places for a negative value",
            value: -1.239,
            precision: 2,
            expected: -1.23,
        },
        { scenario: "tens", value: 1239, precision: -1, expected: 1230 },
        {
            scenario: "tens for a negative value",
            value: -1239,
            precision: -1,
            expected: -1230,
        },
        {
            scenario: "a value smaller than the precision",
            value: 0.004,
            precision: 2,
            expected: 0,
        },
    ])("truncates $scenario", ({ value, precision, expected }) => {
        expect(
            truncateNumber({
                value,
                ...(precision === undefined ? {} : { precision }),
            }),
        ).toBe(expected);
    });

    it("throws a RangeError for an invalid precision and returns undefined for NaN", () => {
        expect(() => truncateNumber({ value: 1, precision: 1.5 })).toThrow(
            RangeError,
        );
        expect(truncateNumber({ value: Number.NaN })).toBeUndefined();
    });
});
