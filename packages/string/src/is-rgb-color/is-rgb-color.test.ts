import { describe, expect, it } from "vitest";
import { isRGBColor } from "./is-rgb-color.js";
describe("isRGBColor", () => {
    it("accepts function syntax", () => {
        expect(isRGBColor("rgb(1, 2, 3)")).toBe(true);
        expect(isRGBColor("rgb(1 2 3 / 0.5)")).toBe(true);
        expect(isRGBColor("red")).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isRGBColor(null as never)).toBe(false);
    });
    it.each([
        {
            input: "",
            expected: false,
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: false,
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: false,
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: false,
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: false,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(isRGBColor(input)).toEqual(expected);
    });
});

describe("isRGBColor syntax", () => {
    it.each([
        {
            value: "rgb(255 0 0)",
            expected: true,
            scenario: "space separated channels",
        },
        {
            value: "rgb(255 0 0 / 50%)",
            expected: true,
            scenario: "a percentage alpha",
        },
        {
            value: "rgb(255 0 0 / 0.5)",
            expected: true,
            scenario: "a decimal alpha",
        },
        {
            value: "rgb(255 0 0 / 2)",
            expected: false,
            scenario: "an alpha above 1",
        },
        {
            value: "rgb(255 0 0 / )",
            expected: false,
            scenario: "an empty alpha",
        },
        {
            value: "rgb(255 0 0 / 0.5 0.5)",
            expected: false,
            scenario: "an alpha with white space",
        },
        {
            value: "rgb(255 0 0 / 1 / 2)",
            expected: false,
            scenario: "two slashes",
        },
        { value: "rgb(255 0)", expected: false, scenario: "two channels" },
        {
            value: "rgb(255, 0, 0, 0.5)",
            expected: true,
            scenario: "four comma separated values",
        },
        {
            value: "rgb(255, 0, 0 / 1)",
            expected: false,
            scenario: "commas mixed with a slash",
        },
        {
            value: "rgb(255,,0)",
            expected: false,
            scenario: "an empty comma piece",
        },
        {
            value: "rgb(255,0,0,1,1)",
            expected: false,
            scenario: "five comma separated values",
        },
        { value: "rgb()", expected: false, scenario: "an empty body" },
        {
            value: "hsl(255 0 0)",
            expected: false,
            scenario: "another function name",
        },
        {
            value: "rgb(300 0 0)",
            expected: false,
            scenario: "a channel above 255",
        },
        {
            value: "rgb(101% 0% 0%)",
            expected: false,
            scenario: "a percentage above 100",
        },
        {
            value: "rgb(100% 0 0)",
            expected: false,
            scenario: "mixed numbers and percentages",
        },
        {
            value: "rgb(abc 0 0)",
            expected: false,
            scenario: "a channel that is not a number",
        },
        {
            value: `rgb(1${"0".repeat(400)} 0 0)`,
            expected: false,
            scenario: "a channel too large for a number",
        },
        {
            value: "rgb(100% 0% 0%)",
            expected: true,
            scenario: "percentage channels",
        },
    ])("returns $expected for $scenario", ({ value, expected }) => {
        expect(isRGBColor(value)).toBe(expected);
    });
});

describe("isRGBColor syntax forms", () => {
    it.each([
        {
            input: "rgb(1, 2, 3)",
            expected: true,
            scenario: "comma separated integers",
        },
        {
            input: "rgba(1, 2, 3, 0.5)",
            expected: true,
            scenario: "rgba with an alpha value",
        },
        {
            input: "rgb(1 2 3 / 50%)",
            expected: true,
            scenario: "space separated channels with a percentage alpha",
        },
        {
            input: "rgb(100%, 0%, 0%)",
            expected: true,
            scenario: "percentage channels",
        },
        {
            input: "rgb(1, 2%, 3)",
            expected: false,
            scenario: "mixed integer and percentage channels",
        },
        { input: "rgb()", expected: false, scenario: "no channels" },
        { input: "rgb(1, 2)", expected: false, scenario: "two channels" },
        { input: "hsl(1,2,3)", expected: false, scenario: "an hsl color" },
        { input: 1, expected: false, scenario: "a number" },
    ])("returns $expected for $scenario", ({ input, expected }) => {
        expect(isRGBColor(input as never)).toBe(expected);
    });
});
