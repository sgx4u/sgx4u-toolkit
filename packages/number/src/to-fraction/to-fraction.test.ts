import { describe, expect, it } from "vitest";
import { toFraction } from "../index.js";

describe("toFraction", () => {
    it("covers the documented behavior", () => {
        expect(toFraction({ value: 0.5 })).toEqual({
            numerator: 1,
            denominator: 2,
        });
        expect(toFraction({ value: 1 / 3, maximumDenominator: 10 })).toEqual({
            numerator: 1,
            denominator: 3,
        });
        expect(toFraction({ value: 0 })).toEqual({
            numerator: 0,
            denominator: 1,
        });
        expect(toFraction({ value: Number.NaN })).toBeUndefined();
    });
});

describe("toFraction scenarios", () => {
    it.each([
        {
            scenario: "a half",
            value: 0.5,
            maximumDenominator: undefined,
            expected: { numerator: 1, denominator: 2 },
        },
        {
            scenario: "three quarters",
            value: 0.75,
            maximumDenominator: undefined,
            expected: { numerator: 3, denominator: 4 },
        },
        {
            scenario: "a negative fraction",
            value: -0.75,
            maximumDenominator: undefined,
            expected: { numerator: -3, denominator: 4 },
        },
        {
            scenario: "an integer",
            value: 3,
            maximumDenominator: undefined,
            expected: { numerator: 3, denominator: 1 },
        },
        {
            scenario: "zero",
            value: 0,
            maximumDenominator: undefined,
            expected: { numerator: 0, denominator: 1 },
        },
        {
            scenario: "a repeating decimal",
            value: 1 / 3,
            maximumDenominator: undefined,
            expected: { numerator: 1, denominator: 3 },
        },
        {
            scenario: "a mixed number",
            value: 2.25,
            maximumDenominator: undefined,
            expected: { numerator: 9, denominator: 4 },
        },
        {
            scenario: "pi with a limit of 7",
            value: Math.PI,
            maximumDenominator: 7,
            expected: { numerator: 22, denominator: 7 },
        },
        {
            scenario: "pi with a limit of 1000",
            value: Math.PI,
            maximumDenominator: 1000,
            expected: { numerator: 355, denominator: 113 },
        },
        {
            scenario: "pi with a limit of 1",
            value: Math.PI,
            maximumDenominator: 1,
            expected: { numerator: 3, denominator: 1 },
        },
        {
            scenario: "an integer with a limit of 1",
            value: 4,
            maximumDenominator: 1,
            expected: { numerator: 4, denominator: 1 },
        },
    ])("converts $scenario", ({ value, maximumDenominator, expected }) => {
        expect(
            toFraction({
                value,
                ...(maximumDenominator === undefined
                    ? {}
                    : { maximumDenominator }),
            }),
        ).toEqual(expected);
    });

    it.each([
        { scenario: "NaN", value: Number.NaN, maximumDenominator: 10 },
        {
            scenario: "Infinity",
            value: Number.POSITIVE_INFINITY,
            maximumDenominator: 10,
        },
        { scenario: "a zero limit", value: 0.5, maximumDenominator: 0 },
        { scenario: "a negative limit", value: 0.5, maximumDenominator: -3 },
        { scenario: "a fractional limit", value: 0.5, maximumDenominator: 1.5 },
        {
            scenario: "a limit beyond the safe range",
            value: 0.5,
            maximumDenominator: 2 ** 53,
        },
        {
            scenario: "a numerator beyond the safe range",
            value: 1e20,
            maximumDenominator: 10,
        },
        {
            scenario: "a magnitude that is not an integer",
            value: Number.MAX_VALUE,
            maximumDenominator: 10,
        },
    ])("returns undefined for $scenario", ({ value, maximumDenominator }) => {
        expect(toFraction({ value, maximumDenominator })).toBeUndefined();
    });
});

describe("toFraction below an absolute cutoff", () => {
    it("keeps a tiny value when the denominator limit can represent it", () => {
        expect(
            toFraction({ value: 5e-13, maximumDenominator: 1e15 }),
        ).toEqual({
            numerator: 1,
            denominator: 2_000_000_000_000,
        });
    });

    it("stays at zero over one when the default limit cannot represent it", () => {
        expect(toFraction({ value: 5e-13 })).toEqual({
            numerator: 0,
            denominator: 1,
        });
    });

    it("snaps a value that is only one unit in the last place from an integer", () => {
        expect(toFraction({ value: 1 + Number.EPSILON })).toEqual({
            numerator: 1,
            denominator: 1,
        });
    });

    it("stops when the next continued-fraction term is not a safe integer", () => {
        expect(toFraction({ value: 1e-20, maximumDenominator: 10000 })).toEqual(
            {
                numerator: 0,
                denominator: 1,
            },
        );
    });
});

describe("toFraction with a negative value", () => {
    it("keeps the sign on the numerator", () => {
        expect(toFraction({ value: -0.5, maximumDenominator: 10 })).toEqual({
            numerator: -1,
            denominator: 2,
        });
    });
});
