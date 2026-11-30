import { describe, expect, it } from "vitest";
import { isIBAN } from "./is-iban.js";
describe("isIBAN", () => {
    it("checks published examples", () => {
        expect(isIBAN("GB82WEST12345698765432")).toBe(true);
        expect(isIBAN("DE89370400440532013000")).toBe(true);
        expect(isIBAN("GB82WEST12345698765433")).toBe(false);
        expect(isIBAN("XX00")).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isIBAN(null as never)).toBe(false);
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
        expect(isIBAN(input)).toEqual(expected);
    });
});

describe("isIBAN country and length", () => {
    it.each([
        { value: "XX82WEST12345698765432", scenario: "an unknown country" },
        {
            value: "GB82WEST1234569876543",
            scenario: "a length that does not match the country",
        },
    ])("rejects $scenario", ({ value }) => {
        expect(isIBAN(value)).toBe(false);
    });
});
