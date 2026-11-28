import { describe, expect, it } from "vitest";
import { parseCurrency } from "../index.js";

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
            expected: undefined,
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
