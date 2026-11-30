import { describe, expect, it } from "vitest";
import { isISSN } from "./is-issn.js";
describe("isISSN", () => {
    it("checks the checksum", () => {
        expect(isISSN("0378-5955")).toBe(true);
        expect(isISSN("0378-5954")).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isISSN(null as never)).toBe(false);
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
        expect(isISSN(input)).toEqual(expected);
    });
});

describe("isISSN formats", () => {
    it.each([
        {
            value: "03178471",
            expected: true,
            scenario: "digits without a hyphen",
        },
        {
            value: "0317-8471",
            expected: true,
            scenario: "digits with a hyphen",
        },
        {
            value: "2434-561X",
            expected: true,
            scenario: "an uppercase X check digit",
        },
        {
            value: "2434-561x",
            expected: true,
            scenario: "a lowercase x check digit",
        },
        {
            value: "03-178471",
            expected: false,
            scenario: "a hyphen in the wrong place",
        },
        { value: "0317847", expected: false, scenario: "seven digits" },
    ])("returns $expected for $scenario", ({ value, expected }) => {
        expect(isISSN(value)).toBe(expected);
    });
});
