import { describe, expect, it } from "vitest";
import { toCurrencyWords } from "../../en.js";

describe("toCurrencyWords en", () => {
    it("covers the documented behavior", () => {
        expect(toCurrencyWords({ value: 1, currency: "USD" })).toBe(
            "one dollar",
        );
        expect(toCurrencyWords({ value: 2, currency: "INR" })).toContain(
            "rupees",
        );
        expect(() => toCurrencyWords({ value: 1, currency: "US" })).toThrow(
            RangeError,
        );
    });
});

describe("toCurrencyWords style validation", () => {
    it("returns undefined for an unknown style", () => {
        expect(
            toCurrencyWords({
                value: 1,
                currency: "USD",
                style: "fancy" as never,
            }),
        ).toBeUndefined();
    });
});

describe("toCurrencyWords amounts and styles", () => {
    it.each([
        {
            scenario: "one dollar",
            value: 1,
            currency: "USD",
            expected: "one dollar",
        },
        {
            scenario: "one dollar and one cent",
            value: 1.01,
            currency: "USD",
            expected: "one dollar and one cent",
        },
        {
            scenario: "dollars and cents",
            value: 2.5,
            currency: "USD",
            expected: "two dollars and fifty cents",
        },
        {
            scenario: "a negative amount",
            value: -2,
            currency: "USD",
            expected: "minus two dollars",
        },
        {
            scenario: "zero",
            value: 0,
            currency: "USD",
            expected: "zero dollars",
        },
        {
            scenario: "only cents",
            value: 0.5,
            currency: "USD",
            expected: "zero dollars and fifty cents",
        },
        {
            scenario: "a single penny",
            value: 0.01,
            currency: "GBP",
            expected: "zero pounds and one penny",
        },
        {
            scenario: "an unknown currency code",
            value: 2.5,
            currency: "XYZ",
            expected: "two XYZ and fifty minors",
        },
        {
            scenario: "NaN",
            value: Number.NaN,
            currency: "USD",
            expected: undefined,
        },
        {
            scenario: "an amount written with an exponent",
            value: 1e21,
            currency: "USD",
            expected: undefined,
        },
        {
            scenario: "an amount beyond the safe range",
            value: 1e20,
            currency: "USD",
            expected: undefined,
        },
    ])("spells $scenario", ({ value, currency, expected }) => {
        expect(toCurrencyWords({ value, currency })).toBe(expected);
    });

    it.each([
        {
            scenario: "whole dollars",
            value: 5,
            currency: "USD",
            expected: "Dollars Five Only",
        },
        {
            scenario: "dollars and one cent",
            value: 1.01,
            currency: "USD",
            expected: "Dollars One and One Cent Only",
        },
        {
            scenario: "dollars and several cents",
            value: 1.5,
            currency: "USD",
            expected: "Dollars One and Fifty Cents Only",
        },
        {
            scenario: "an unknown currency code",
            value: 5,
            currency: "XYZ",
            expected: "XYZ Five Only",
        },
        {
            scenario: "a negative amount",
            value: -5,
            currency: "USD",
            expected: undefined,
        },
    ])("writes a cheque for $scenario", ({ value, currency, expected }) => {
        expect(toCurrencyWords({ value, currency, style: "cheque" })).toBe(
            expected,
        );
    });

    it.each(["usd", "US", "", "USDX"])(
        "throws a RangeError for the currency %s",
        (currency) => {
            expect(() => toCurrencyWords({ value: 1, currency })).toThrow(
                RangeError,
            );
        },
    );
});

describe("toCurrencyWords minor units, negatives and unknown currencies", () => {
    it.each([
        {
            scenario: "a fractional dollar amount",
            parameters: { value: 1.5, currency: "USD" },
            expected: "cent",
        },
        {
            scenario: "a negative euro amount",
            parameters: { value: -2, currency: "EUR" },
            expected: "minus",
        },
        {
            scenario: "an unknown currency code",
            parameters: { value: 1, currency: "XYZ" },
            expected: "XYZ",
        },
    ])("includes $expected for $scenario", ({ parameters, expected }) => {
        expect(toCurrencyWords(parameters)).toContain(expected);
    });

    it("returns undefined for a negative amount in cheque style", () => {
        expect(
            toCurrencyWords({ value: -1, currency: "USD", style: "cheque" }),
        ).toBeUndefined();
    });
});
