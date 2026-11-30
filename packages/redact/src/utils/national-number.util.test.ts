import { describe, expect, it } from "vitest";
import {
    hasBalancedParentheses,
    readNationalSignificantNumber,
} from "./national-number.util.js";

describe("readNationalSignificantNumber", () => {
    it.each([
        {
            scenario: "a number with the country code",
            value: "+44 20 7946 0958",
            expected: "2079460958",
        },
        {
            scenario: "a bracketed trunk 0 after the country code",
            value: "+44 (0)20 7946 0958",
            expected: "2079460958",
        },
        {
            scenario: "a national number with a trunk 0",
            value: "020 7946 0958",
            expected: "2079460958",
        },
        {
            scenario: "a national number without a trunk 0",
            value: "7946 0958",
            expected: "79460958",
        },
    ])("reads $scenario", ({ value, expected }) => {
        expect(
            readNationalSignificantNumber({ value, countryCode: "44" }),
        ).toBe(expected);
    });
});

describe("hasBalancedParentheses", () => {
    it.each([
        { value: "020 7946 0958", expected: true },
        { value: "(020) 7946 0958", expected: true },
        { value: "020) 7946 0958", expected: false },
        { value: "(020 7946 0958", expected: false },
    ])("is $expected for $value", ({ value, expected }) => {
        expect(hasBalancedParentheses(value)).toBe(expected);
    });
});
