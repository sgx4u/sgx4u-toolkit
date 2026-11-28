import { describe, expect, it } from "vitest";
import { fromRomanNumeral } from "../index.js";

describe("fromRomanNumeral", () => {
    it("covers the documented behavior", () => {
        expect(fromRomanNumeral("IV")).toBe(4);
        expect(fromRomanNumeral("iv")).toBe(4);
        expect(fromRomanNumeral("CMXCIX")).toBe(999);
        expect(fromRomanNumeral("IIX")).toBeUndefined();
        expect(fromRomanNumeral("VV")).toBeUndefined();
        expect(fromRomanNumeral("")).toBeUndefined();
        expect(fromRomanNumeral("(IV)")).toBe(4000);
    });
});

describe("fromRomanNumeral scenarios", () => {
    it.each([
        { scenario: "a subtractive numeral", value: "XLIX", expected: 49 },
        { scenario: "mixed case", value: "mCmXcIx", expected: 1999 },
        { scenario: "surrounding spaces", value: "  XII  ", expected: 12 },
        {
            scenario: "the largest standard numeral",
            value: "MMMCMXCIX",
            expected: 3999,
        },
        {
            scenario: "a thousands group with a remainder",
            value: "(IV)DC",
            expected: 4600,
        },
        {
            scenario: "a lowercase thousands group with a remainder",
            value: "(x)v",
            expected: 10005,
        },
        {
            scenario: "the largest extended numeral",
            value: "(MMMCMXCIX)CMXCIX",
            expected: 3999999,
        },
        {
            scenario: "a thousands group with an invalid group inside",
            value: "(IIII)",
            expected: undefined,
        },
        {
            scenario: "an invalid remainder after a group",
            value: "(X)IIII",
            expected: undefined,
        },
        { scenario: "an empty group", value: "()", expected: undefined },
        { scenario: "only spaces", value: "   ", expected: undefined },
        {
            scenario: "a symbol that is not a numeral",
            value: "XYZ",
            expected: undefined,
        },
        {
            scenario: "more than three thousands",
            value: "MMMM",
            expected: undefined,
        },
    ])("parses $scenario", ({ value, expected }) => {
        expect(fromRomanNumeral(value)).toBe(expected);
    });
});

describe("fromRomanNumeral with malformed numerals", () => {
    it.each([
        { scenario: "a symbol repeated four times", text: "IIII" },
        {
            scenario: "parentheses around an invalid subtraction",
            text: "(IIX)",
        },
    ])("returns undefined for $scenario", ({ text }) => {
        expect(fromRomanNumeral(text)).toBeUndefined();
    });
});
