import { describe, expect, it } from "vitest";
import { isPostalCode } from "./is-postal-code.js";

describe("isPostalCode", () => {
    it("matches known country patterns", () => {
        expect(isPostalCode({ value: "90210", country: "US" })).toBe(true);
        expect(isPostalCode({ value: "90210-1234", country: "us" })).toBe(true);
        expect(isPostalCode({ value: "12345", country: "DE" })).toBe(true);
        expect(isPostalCode({ value: "SW1A 1AA", country: "GB" })).toBe(true);
        expect(isPostalCode({ value: "12", country: "US" })).toBe(false);
        expect(
            isPostalCode({ value: 1 as unknown as string, country: "US" }),
        ).toBe(false);
        expect(isPostalCode(null)).toBe(false);
    });

    it("requires a known country", () => {
        expect(() => isPostalCode("90210")).toThrow(RangeError);
        expect(() => isPostalCode({ value: "1", country: "ZZ" })).toThrow(
            RangeError,
        );
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isPostalCode(null as never)).toBe(false);
    });
    it.each([
        {
            input: { value: "", country: "US" },
            expected: false,
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧", country: "US" },
            expected: false,
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301", country: "US" },
            expected: false,
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا", country: "US" },
            expected: false,
            scenario: "Arabic text",
        },
        {
            input: { value: "你好", country: "US" },
            expected: false,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(isPostalCode(input)).toEqual(expected);
    });
});

describe("isPostalCode country option", () => {
    it("throws a RangeError for an empty country", () => {
        expect(() => isPostalCode({ value: "12345", country: "" })).toThrow(
            RangeError,
        );
    });
});
