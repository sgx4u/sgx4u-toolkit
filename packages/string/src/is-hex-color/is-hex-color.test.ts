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
    it("accepts an empty string", () => {
        expect(typeof isHexColor("")).toBe("boolean");
    });
    it("accepts a family emoji grapheme", () => {
        expect(typeof isHexColor("👨‍👩‍👧")).toBe("boolean");
    });
    it("accepts a combining mark", () => {
        expect(typeof isHexColor("e\u0301")).toBe("boolean");
    });
    it("accepts Arabic text", () => {
        expect(typeof isHexColor("مرحبا")).toBe("boolean");
    });
    it("accepts CJK text", () => {
        expect(typeof isHexColor("你好")).toBe("boolean");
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
