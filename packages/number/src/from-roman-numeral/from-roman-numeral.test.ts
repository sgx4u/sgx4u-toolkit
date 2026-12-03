import {
    assert,
    boolean,
    constantFrom,
    integer,
    nat,
    property,
} from "fast-check";
import { describe, expect, it } from "vitest";
import { fromRomanNumeral, toRomanNumeral } from "../index.js";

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

describe("fromRomanNumeral accepts one spelling per value", () => {
    it.each([
        {
            scenario: "a thousands group with a thousand in the tail",
            value: "(IV)MMM",
        },
        { scenario: "a group below four thousand", value: "(III)" },
        { scenario: "a one-thousand group", value: "(I)" },
        {
            scenario: "a group with a plain tail below four thousand",
            value: "(III)DCC",
        },
        { scenario: "a group with a larger group in the tail", value: "(V)M" },
    ])("rejects $scenario", ({ value }) => {
        expect(fromRomanNumeral(value)).toBeUndefined();
    });

    it("still reads the smallest extended numeral", () => {
        expect(fromRomanNumeral("(IV)")).toBe(4000);
    });

    it("reads an edited numeral only as the spelling toRomanNumeral writes", () => {
        assert(
            property(
                integer({ min: 1, max: 3_999_999 }),
                nat(20),
                constantFrom(..."()IVXLCDM"),
                boolean(),
                (number, position, character, insert) => {
                    const written =
                        toRomanNumeral({ value: number, style: "extended" }) ??
                        "";
                    const index = position % (written.length + 1);
                    const text = `${written.slice(0, index)}${character}${written.slice(index + (insert ? 0 : 1))}`;
                    const value = fromRomanNumeral(text);
                    if (value === undefined) return;

                    expect(toRomanNumeral({ value, style: "extended" })).toBe(
                        text,
                    );
                },
            ),
            { numRuns: 3000, seed: 20_261_203 },
        );
    });
});
