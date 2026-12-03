import { describe, expect, it } from "vitest";
import { formatCurrency, parseCurrency } from "../index.js";

describe("parseCurrency", () => {
    it("covers the documented behavior", () => {
        expect(
            parseCurrency({
                value: "₹1,00,000",
                locale: "en-IN",
                currency: "INR",
            }),
        ).toBe(100000);
        expect(
            parseCurrency({
                value: "1.234,56 €",
                locale: "de-DE",
                currency: "EUR",
            }),
        ).toBe(1234.56);
        expect(
            parseCurrency({
                value: "$1,234.50",
                locale: "en-US",
                currency: "USD",
            }),
        ).toBe(1234.5);
        expect(parseCurrency({ value: "₹1,000", locale: "en-IN" })).toBe(1000);
        expect(parseCurrency({ value: "1,000₹", locale: "en-IN" })).toBe(1000);
        expect(() => parseCurrency({ value: "1", currency: "US" })).toThrow(
            RangeError,
        );
        expect(() => parseCurrency({ value: "1", locale: "bad tag" })).toThrow(
            RangeError,
        );
    });
});

describe("parseCurrency without a currency code", () => {
    it.each([
        { scenario: "a leading symbol", value: "$1,234.50", expected: 1234.5 },
        { scenario: "a trailing symbol", value: "5 \u20ac", expected: 5 },
        { scenario: "a negative number", value: "-5", expected: -5 },
        { scenario: "a positive sign", value: "+5", expected: 5 },
        { scenario: "a leading decimal point", value: ".5", expected: 0.5 },
        { scenario: "a leading separator", value: ",5", expected: 5 },
        { scenario: "a plain number", value: "1,234", expected: 1234 },
        {
            scenario: "a symbol after a minus sign",
            value: "-$5",
            expected: -5,
        },
        { scenario: "only a symbol", value: "$", expected: undefined },
    ])("parses $scenario", ({ value, expected }) => {
        expect(parseCurrency({ value, locale: "en-US" })).toBe(expected);
    });
});

describe("parseCurrency with the Indian locale", () => {
    it("parses a rupee amount with Indian grouping", () => {
        expect(parseCurrency({ value: "₹1,000", locale: "en-IN" })).toBe(1000);
    });
});

describe("parseCurrency keeps the sign of an amount", () => {
    it.each([
        { scenario: "a trailing minus sign", value: "$5-", expected: -5 },
        { scenario: "a Unicode minus sign", value: "\u2212$5", expected: -5 },
        {
            scenario: "a minus sign before a spaced symbol",
            value: "- $5",
            expected: -5,
        },
        { scenario: "a plus sign before a symbol", value: "+$5", expected: 5 },
        {
            scenario: "a minus sign and a code after the amount",
            value: "5 USD-",
            expected: -5,
        },
        { scenario: "an accounting amount", value: "($5)", expected: -5 },
        {
            scenario: "an accounting amount with decimals",
            value: "($1,234.50)",
            expected: -1234.5,
        },
        { scenario: "an accounting zero", value: "($0)", expected: 0 },
        {
            scenario: "a minus sign inside parentheses",
            value: "(-$5)",
            expected: undefined,
        },
        {
            scenario: "a sign on both sides",
            value: "-$5-",
            expected: undefined,
        },
    ])("parses $scenario", ({ value, expected }) => {
        expect(parseCurrency({ value, locale: "en-US" })).toBe(expected);
    });

    it("reads the accounting text that formatCurrency writes", () => {
        const text = formatCurrency({
            value: -1234.5,
            currency: "USD",
            locale: "en-US",
            currencySign: "accounting",
        });

        expect(text).toBe("($1,234.50)");
        expect(parseCurrency({ value: text ?? "", locale: "en-US" })).toBe(
            -1234.5,
        );
        expect(
            parseCurrency({
                value: text ?? "",
                locale: "en-US",
                currency: "USD",
            }),
        ).toBe(-1234.5);
    });
});
