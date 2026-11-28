import { describe, expect, it } from "vitest";
import { formatNumber, parseLocaleNumber } from "../index.js";

describe("parseLocaleNumber", () => {
    it("covers the documented behavior", () => {
        expect(
            parseLocaleNumber({ value: "12,34,567.89", locale: "en-IN" }),
        ).toBe(1234567.89);
        expect(parseLocaleNumber({ value: "1.234,56", locale: "de-DE" })).toBe(
            1234.56,
        );
        expect(parseLocaleNumber({ value: "1,234.5", locale: "en-US" })).toBe(
            1234.5,
        );
        expect(parseLocaleNumber({ value: "1 234,5", locale: "fr-FR" })).toBe(
            1234.5,
        );
        expect(parseLocaleNumber({ value: "١٬٢٣٤٫٥", locale: "ar-EG" })).toBe(
            1234.5,
        );
        expect(
            parseLocaleNumber({ value: "nope", locale: "en-US" }),
        ).toBeUndefined();
        expect(() => parseLocaleNumber({ value: "1", locale: "en-" })).toThrow(
            RangeError,
        );
        const locales = ["en-US", "en-IN", "de-DE", "fr-FR", "ja-JP"] as const;
        for (const locale of locales) {
            for (const value of [0, 1, -2, 12.5, 1234]) {
                const formatted = formatNumber({
                    value,
                    locale,
                    maximumFractionDigits: 2,
                    useGrouping: true,
                });
                expect(
                    parseLocaleNumber({ value: formatted ?? "", locale }),
                ).toBe(value);
            }
        }
    });
});

describe("parseLocaleNumber signs and separators", () => {
    it.each([
        {
            scenario: "a leading plus sign",
            value: "+5",
            locale: "en-US",
            expected: 5,
        },
        {
            scenario: "a spaced leading plus sign",
            value: "+ 5",
            locale: "en-US",
            expected: 5,
        },
        {
            scenario: "a plain plus sign in a locale with its own sign",
            value: "+5",
            locale: "ar-EG",
            expected: 5,
        },
        {
            scenario: "a trailing minus sign",
            value: "5-",
            locale: "en-US",
            expected: -5,
        },
        {
            scenario: "a trailing locale minus sign",
            value: "5\u2212",
            locale: "sv-SE",
            expected: -5,
        },
        {
            scenario: "a leading locale minus sign",
            value: "\u22125",
            locale: "sv-SE",
            expected: -5,
        },
        {
            scenario: "a plain minus sign in a locale with its own sign",
            value: "-5",
            locale: "sv-SE",
            expected: -5,
        },
        {
            scenario: "a doubled minus sign",
            value: "--5",
            locale: "en-US",
            expected: undefined,
        },
        {
            scenario: "a plus followed by a minus",
            value: "+-5",
            locale: "en-US",
            expected: undefined,
        },
        {
            scenario: "an empty string",
            value: "",
            locale: "en-US",
            expected: undefined,
        },
        {
            scenario: "only spaces",
            value: "   ",
            locale: "en-US",
            expected: undefined,
        },
        {
            scenario: "a magnitude that overflows",
            value: "1e999",
            locale: "en-US",
            expected: undefined,
        },
        {
            scenario: "a percent sign",
            value: "5%",
            locale: "en-US",
            expected: undefined,
        },
        {
            scenario: "a leading percent sign",
            value: "%5",
            locale: "en-US",
            expected: undefined,
        },
    ])("parses $scenario", ({ value, locale, expected }) => {
        expect(parseLocaleNumber({ value, locale })).toBe(expected);
    });

    it("parses without a locale", () => {
        expect(parseLocaleNumber({ value: "12" })).toBe(12);
    });
});

describe("parseLocaleNumber trailing signs in a locale with its own minus", () => {
    it("accepts a plain trailing minus sign", () => {
        expect(parseLocaleNumber({ value: "5-", locale: "sv-SE" })).toBe(-5);
    });
});

describe("parseLocaleNumber with a percent sign", () => {
    it("returns undefined for a percent value", () => {
        expect(
            parseLocaleNumber({ value: "25%", locale: "en-US" }),
        ).toBeUndefined();
    });
});
