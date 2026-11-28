import { describe, expect, it } from "vitest";
import { parsePercent } from "../index.js";

describe("parsePercent", () => {
    it("covers the documented behavior", () => {
        expect(parsePercent({ value: "25%" })).toBe(0.25);
        expect(parsePercent({ value: "25 %" })).toBe(0.25);
        expect(parsePercent({ value: "25" })).toBe(0.25);
        expect(parsePercent({ value: 25 })).toBe(0.25);
        expect(parsePercent({ value: "12,5 %", locale: "de-DE" })).toBe(0.125);
        expect(parsePercent({ value: "٢٥٪", locale: "ar-EG" })).toBe(0.25);
        expect(parsePercent({ value: Number.NaN })).toBeUndefined();
        expect(() => parsePercent({ value: "1", locale: "" })).toThrow(
            RangeError,
        );
    });
});

describe("parsePercent symbols and invalid input", () => {
    it.each([
        {
            scenario: "a percent sign at the start",
            value: "%25",
            locale: "en-US",
            expected: 0.25,
        },
        {
            scenario: "a spaced percent sign at the start",
            value: "% 25",
            locale: "en-US",
            expected: 0.25,
        },
        {
            scenario: "a plain percent sign in a locale with its own sign",
            value: "25%",
            locale: "ar-EG",
            expected: 0.25,
        },
        {
            scenario:
                "a plain percent sign at the start in a locale with its own sign",
            value: "%25",
            locale: "ar-EG",
            expected: 0.25,
        },
        {
            scenario: "a number without a percent sign",
            value: "25",
            locale: "en-US",
            expected: 0.25,
        },
        {
            scenario: "text that is not a number",
            value: "abc%",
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
            scenario: "a magnitude that overflows",
            value: "1e999%",
            locale: "en-US",
            expected: undefined,
        },
    ])("parses $scenario", ({ value, locale, expected }) => {
        expect(parsePercent({ value, locale })).toBe(expected);
    });

    it("returns undefined for a value that is neither a string nor a number", () => {
        expect(parsePercent({ value: null as never })).toBeUndefined();
        expect(parsePercent({ value: Number.NaN })).toBeUndefined();
    });
});
