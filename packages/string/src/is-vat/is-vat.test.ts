import { describe, expect, it } from "vitest";
import { isVAT } from "./is-vat.js";

describe("isVAT", () => {
    it("checks Belgium, the United Kingdom, and the Netherlands", () => {
        expect(isVAT("BE0428759497")).toBe(true);
        expect(isVAT("BE 0428.7594-97")).toBe(true);
        expect(isVAT("BE0428759498")).toBe(false);
        expect(isVAT("GB123456782")).toBe(true);
        expect(isVAT("GB123456783")).toBe(false);
        expect(isVAT("GB123456782001")).toBe(true);
        expect(isVAT("NL123456782B01")).toBe(true);
        expect(isVAT("NL123456783B01")).toBe(false);
        expect(isVAT({ value: "0428759497", country: "BE" })).toBe(true);
    });

    it("uses patterns for other prefixes", () => {
        expect(isVAT("DE123456789")).toBe(true);
        expect(isVAT("DE12345678")).toBe(false);
        expect(isVAT("FRAB123456789")).toBe(true);
        expect(isVAT("XX123")).toBe(false);
        expect(isVAT({ value: "BE0428759497", country: "NL" })).toBe(false);
        expect(isVAT(null)).toBe(false);
        expect(() => isVAT({ value: "1", country: "ZZ" })).toThrow(RangeError);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isVAT(null as never)).toBe(false);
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
        expect(isVAT(input)).toEqual(expected);
    });
});

describe("isVAT country option and checksums", () => {
    it.each([
        {
            value: "BE428759497",
            options: {},
            expected: true,
            scenario: "a Belgian number with nine digits",
        },
        {
            value: "0428759497",
            options: { country: "be" },
            expected: true,
            scenario:
                "a number with no country prefix when the country is given",
        },
        {
            value: "BE0428759497",
            options: { country: "BE" },
            expected: true,
            scenario: "a number with the matching country prefix",
        },
        {
            value: "XX123456789",
            options: {},
            expected: false,
            scenario: "an unknown country prefix",
        },
        {
            value: "GB000000000",
            options: {},
            expected: true,
            scenario: "a UK number whose weighted sum divides by 97",
        },
        {
            value: "NL100000060B01",
            options: {},
            expected: false,
            scenario: "a Dutch number whose remainder is above 9",
        },
        {
            value: "NL100000083B01",
            options: {},
            expected: true,
            scenario: "a Dutch number with a matching check digit",
        },
    ])("returns $expected for $scenario", ({ value, options, expected }) => {
        expect(isVAT({ value, ...options })).toBe(expected);
    });

    it("throws a RangeError for an unknown country option", () => {
        expect(() => isVAT({ value: "1", country: "XX" })).toThrow(RangeError);
    });
});

describe("isVAT forms", () => {
    it.each([
        {
            input: "BE0000000097",
            expected: true,
            scenario: "a Belgian number with a country prefix",
        },
        {
            input: "GBGD123",
            expected: true,
            scenario: "a British government department number",
        },
        {
            input: { value: "DE 123456789", country: "DE" },
            expected: true,
            scenario: "a German number with a space and a country option",
        },
    ])("returns $expected for $scenario", ({ input, expected }) => {
        expect(isVAT(input as never)).toBe(expected);
    });

    it("throws a RangeError for an empty country", () => {
        expect(() => isVAT({ value: "1", country: "" })).toThrow(RangeError);
    });
});
