import { describe, expect, it } from "vitest";
import { isHexColor } from "./is-hex-color.js";
describe("isHexColor", () => {
    it("accepts short and long forms", () => {
        expect(isHexColor("#fff")).toBe(true);
        expect(isHexColor("ffffff")).toBe(true);
        expect(isHexColor("#ffff")).toBe(true);
        expect(isHexColor("ggg")).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isHexColor(null as never)).toBe(false);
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
        expect(isHexColor(input)).toEqual(expected);
    });
});

describe("isHexColor option rules", () => {
    it.each([
        {
            value: "#abc",
            options: { allowShort: false },
            expected: false,
            scenario: "a short color when short is off",
        },
        {
            value: "#abcd",
            options: { allowShort: false },
            expected: false,
            scenario: "a short alpha color when short is off",
        },
        {
            value: "#aabbccdd",
            options: { allowAlpha: false },
            expected: false,
            scenario: "an alpha color when alpha is off",
        },
        {
            value: "#abcd",
            options: { allowAlpha: false },
            expected: false,
            scenario: "a short alpha color when alpha is off",
        },
        {
            value: "#aabbcc",
            options: { allowShort: false, allowAlpha: false },
            expected: true,
            scenario: "a plain long color with both off",
        },
        {
            value: "#abcde",
            options: {},
            expected: false,
            scenario: "five digits",
        },
        {
            value: "#aabbccd",
            options: {},
            expected: false,
            scenario: "seven digits",
        },
        {
            value: "#aabbccdd",
            options: {},
            expected: true,
            scenario: "eight digits",
        },
    ])("returns $expected for $scenario", ({ value, options, expected }) => {
        expect(isHexColor({ value, ...options })).toBe(expected);
    });
});
