import { describe, expect, it } from "vitest";
import { toWords } from "../../en.js";

describe("toWords en", () => {
    it("covers the documented behavior", () => {
        expect(toWords({ value: 0 })).toBe("zero");
        expect(toWords({ value: -3 })).toBe("minus three");
        expect(toWords({ value: 1.5 })).toBe("one point five");
        expect(toWords({ value: 21, kind: "ordinal" })).toBe("twenty-first");
        expect(toWords({ value: Number.NaN })).toBeUndefined();
    });
});

describe("toWords bigints, fractions, and limits", () => {
    it.each([
        {
            scenario: "a bigint",
            value: 123n,
            expected: "one hundred twenty-three",
        },
        { scenario: "a negative bigint", value: -5n, expected: "minus five" },
        { scenario: "a zero bigint", value: 0n, expected: "zero" },
        {
            scenario: "the largest scale",
            value: 10n ** 33n,
            expected: "one decillion",
        },
        {
            scenario: "the largest spellable bigint",
            value: 10n ** 36n - 1n,
            expected:
                "nine hundred ninety-nine decillion nine hundred ninety-nine nonillion nine hundred ninety-nine octillion nine hundred ninety-nine septillion nine hundred ninety-nine sextillion nine hundred ninety-nine quintillion nine hundred ninety-nine quadrillion nine hundred ninety-nine trillion nine hundred ninety-nine billion nine hundred ninety-nine million nine hundred ninety-nine thousand nine hundred ninety-nine",
        },
        {
            scenario: "a bigint above the largest scale",
            value: 10n ** 36n,
            expected: undefined,
        },
        {
            scenario: "a negative bigint above the largest scale",
            value: -(10n ** 40n),
            expected: undefined,
        },
        {
            scenario: "one decimal place",
            value: 1.5,
            expected: "one point five",
        },
        {
            scenario: "two decimal places",
            value: 1.25,
            expected: "one point two five",
        },
        {
            scenario: "a negative decimal",
            value: -1.5,
            expected: "minus one point five",
        },
        {
            scenario: "a leading zero decimal",
            value: 0.05,
            expected: "zero point zero five",
        },
        { scenario: "three decimal places", value: 1.255, expected: undefined },
        {
            scenario: "a number written with an exponent",
            value: 1e21,
            expected: undefined,
        },
        { scenario: "NaN", value: Number.NaN, expected: undefined },
        {
            scenario: "Infinity",
            value: Number.POSITIVE_INFINITY,
            expected: undefined,
        },
        { scenario: "negative zero", value: -0, expected: "zero" },
    ])("spells $scenario", ({ value, expected }) => {
        expect(toWords({ value })).toBe(expected);
    });

    it.each([
        { scenario: "a bigint", value: 21n, expected: "twenty-first" },
        {
            scenario: "a bigint above the largest scale",
            value: 10n ** 40n,
            expected: undefined,
        },
        { scenario: "a decimal", value: 1.5, expected: undefined },
        { scenario: "zero", value: 0, expected: "zeroth" },
        {
            scenario: "a round number of tens",
            value: 20,
            expected: "twentieth",
        },
        {
            scenario: "a number with a hundred and a remainder",
            value: 101,
            expected: "one hundred first",
        },
        { scenario: "a round hundred", value: 100, expected: "one hundredth" },
        {
            scenario: "a hundred and a round ten",
            value: 120,
            expected: "one hundred twentieth",
        },
        {
            scenario: "a round thousand",
            value: 1000,
            expected: "one thousandth",
        },
        {
            scenario: "a thousand and one",
            value: 1001,
            expected: "one thousand first",
        },
    ])("spells the ordinal of $scenario", ({ value, expected }) => {
        expect(toWords({ value, kind: "ordinal" })).toBe(expected);
    });

    it("returns undefined for an unknown kind", () => {
        expect(toWords({ value: 1, kind: "fancy" as never })).toBeUndefined();
    });
});

describe("toWords ordinals, decimals and unknown kinds", () => {
    it.each([
        {
            scenario: "an ordinal above one hundred",
            parameters: { value: 101, kind: "ordinal" as const },
            expected: "one hundred first",
        },
        {
            scenario: "a decimal fraction",
            parameters: { value: 1.25 },
            expected: "one point two five",
        },
        {
            scenario: "an unknown kind",
            parameters: { value: 1, kind: "other" as "cardinal" },
            expected: undefined,
        },
    ])("handles $scenario", ({ parameters, expected }) => {
        expect(toWords(parameters)).toBe(expected);
    });
});
