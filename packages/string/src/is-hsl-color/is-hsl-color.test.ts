import { describe, expect, it } from "vitest";
import { isHSLColor } from "./is-hsl-color.js";
describe("isHSLColor", () => {
    it("accepts function syntax", () => {
        expect(isHSLColor("hsl(120, 50%, 40%)")).toBe(true);
        expect(isHSLColor("hsl(120 50% 40% / 50%)")).toBe(true);
        expect(isHSLColor("red")).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isHSLColor(null as never)).toBe(false);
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
        expect(isHSLColor(input)).toEqual(expected);
    });
});

describe("isHSLColor syntax", () => {
    it.each([
        {
            value: "hsl(120 100% 50%)",
            expected: true,
            scenario: "space separated channels",
        },
        {
            value: "hsl(120 100% 50% / 50%)",
            expected: true,
            scenario: "a percentage alpha",
        },
        {
            value: "hsl(120 100% 50% / 0.5)",
            expected: true,
            scenario: "a decimal alpha",
        },
        {
            value: "hsl(120 100% 50% / 1.5)",
            expected: false,
            scenario: "an alpha above 1",
        },
        {
            value: "hsl(120 100% 50% / 150%)",
            expected: false,
            scenario: "a percentage alpha above 100",
        },
        {
            value: "hsl(120 100% 50% / )",
            expected: false,
            scenario: "an empty alpha",
        },
        {
            value: "hsl(120 100% 50% / 0.5 0.5)",
            expected: false,
            scenario: "an alpha with white space",
        },
        {
            value: "hsl(120 100% 50% / 1 / 2)",
            expected: false,
            scenario: "two slashes",
        },
        {
            value: "hsl(120 100%)",
            expected: false,
            scenario: "two space separated channels",
        },
        {
            value: "hsla(120, 100%, 50%, 0.5)",
            expected: true,
            scenario: "four comma separated values",
        },
        {
            value: "hsl(120,100%,50%,0.5,1)",
            expected: false,
            scenario: "five comma separated values",
        },
        {
            value: "hsl(120,100%)",
            expected: false,
            scenario: "two comma separated values",
        },
        {
            value: "hsl(120,,50%)",
            expected: false,
            scenario: "an empty comma piece",
        },
        {
            value: "hsl(120, 100%, 50 %)",
            expected: false,
            scenario: "white space inside a comma piece",
        },
        {
            value: "hsl(120, 100%, 50% / 1)",
            expected: false,
            scenario: "commas mixed with a slash",
        },
        { value: "hsl()", expected: false, scenario: "an empty body" },
        {
            value: "rgb(120 100% 50%)",
            expected: false,
            scenario: "another function name",
        },
        {
            value: "hsl(120 100 50%)",
            expected: false,
            scenario: "a saturation without a percent sign",
        },
        {
            value: "hsl(120 abc% 50%)",
            expected: false,
            scenario: "a saturation that is not a number",
        },
        {
            value: `hsl(120 1${"0".repeat(400)}% 50%)`,
            expected: false,
            scenario: "a saturation too large for a number",
        },
        {
            value: "hsl(120 100% 101%)",
            expected: false,
            scenario: "a lightness above 100",
        },
        {
            value: "hsl(1.5turn 100% 50%)",
            expected: true,
            scenario: "a hue with an angle unit",
        },
    ])("returns $expected for $scenario", ({ value, expected }) => {
        expect(isHSLColor(value)).toBe(expected);
    });
});

describe("isHSLColor syntax forms", () => {
    it.each([
        {
            input: "hsl(120, 50%, 40%)",
            expected: true,
            scenario: "comma separated channels",
        },
        {
            input: "hsla(120, 50%, 40%, 0.5)",
            expected: true,
            scenario: "hsla with an alpha value",
        },
        {
            input: "hsl(120 50% 40% / 0.2)",
            expected: true,
            scenario: "space separated channels with a slash alpha",
        },
        {
            input: "hsl(nope)",
            expected: false,
            scenario: "non-numeric channels",
        },
        { input: 1, expected: false, scenario: "a number" },
    ])("returns $expected for $scenario", ({ input, expected }) => {
        expect(isHSLColor(input as never)).toBe(expected);
    });
});
