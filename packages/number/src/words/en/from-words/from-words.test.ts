import { describe, expect, it } from "vitest";
import { fromWords } from "../../en.js";

describe("fromWords en", () => {
    it("covers the documented behavior", () => {
        expect(fromWords({ value: "zero" })).toBe(0);
        expect(fromWords({ value: "minus three" })).toBe(-3);
        expect(fromWords({ value: "one point five" })).toBe(1.5);
        expect(fromWords({ value: "twenty-first" })).toBe(21);
        expect(fromWords({ value: "not a number" })).toBeUndefined();
    });
});

describe("fromWords fractions, scales, and invalid text", () => {
    it.each([
        { scenario: "a bare fraction", value: "point five", expected: 0.5 },
        {
            scenario: "two decimal places",
            value: "one point two five",
            expected: 1.25,
        },
        {
            scenario: "a negative fraction",
            value: "minus one point five",
            expected: -1.5,
        },
        {
            scenario: "a hyphenated ordinal",
            value: "twenty-first",
            expected: 21,
        },
        {
            scenario: "an and between groups",
            value: "one hundred and one",
            expected: 101,
        },
        {
            scenario: "a scale without a count",
            value: "thousand",
            expected: 1000,
        },
        {
            scenario: "a hundred without a count",
            value: "hundred",
            expected: 100,
        },
        {
            scenario: "a scale with a count",
            value: "two thousand",
            expected: 2000,
        },
        {
            scenario: "an ordinal scale",
            value: "one thousandth",
            expected: 1000,
        },
        { scenario: "an ordinal ten", value: "thirtieth", expected: 30 },
        {
            scenario: "an ordinal hundred",
            value: "one hundredth",
            expected: 100,
        },
        { scenario: "uppercase words", value: "TWENTY ONE", expected: 21 },
        {
            scenario: "three fraction digits",
            value: "one point two five six",
            expected: undefined,
        },
        {
            scenario: "a fraction word above nine",
            value: "one point ten",
            expected: undefined,
        },
        {
            scenario: "a fraction word that is not a number",
            value: "one point foo",
            expected: undefined,
        },
        { scenario: "an unknown word", value: "foo", expected: undefined },
        { scenario: "an empty string", value: "", expected: undefined },
        { scenario: "only filler words", value: "and", expected: undefined },
        {
            scenario: "a value beyond the safe range",
            value: "one decillion",
            expected: undefined,
        },
    ])("parses $scenario", ({ value, expected }) => {
        expect(fromWords({ value })).toBe(expected);
    });
});

describe("fromWords ordinals and conjunctions", () => {
    it.each([
        { scenario: "an ordinal tens word", value: "twentieth", expected: 20 },
        {
            scenario: "an ordinal hundred word",
            value: "hundredth",
            expected: 100,
        },
        {
            scenario: "a number joined with and",
            value: "one hundred and one",
            expected: 101,
        },
        {
            scenario: "thousands with hundreds",
            value: "one thousand two hundred",
            expected: 1200,
        },
    ])("parses $scenario", ({ value, expected }) => {
        expect(fromWords({ value })).toBe(expected);
    });
});
