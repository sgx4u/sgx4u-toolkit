import { describe, expect, it } from "vitest";
import { isStrongPassword } from "./is-strong-password.js";
describe("isStrongPassword", () => {
    it("checks the default policy", () => {
        expect(isStrongPassword("Abcdef1!")).toBe(true);
        expect(isStrongPassword("abcdef")).toBe(false);
        expect(
            isStrongPassword({
                value: "abcdefgh",
                requireUppercase: false,
                requireNumber: false,
                requireSymbol: false,
            }),
        ).toBe(true);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isStrongPassword(null as never)).toBe(false);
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
        expect(isStrongPassword(input)).toEqual(expected);
    });
});

describe("isStrongPassword requirements", () => {
    it.each([
        {
            value: "ABCDEFG1!",
            expected: false,
            scenario: "no lowercase letter",
        },
        {
            value: "abcdefg1!",
            expected: false,
            scenario: "no uppercase letter",
        },
        { value: "Abcdefgh!", expected: false, scenario: "no number" },
        { value: "Abcdefg1h", expected: false, scenario: "no symbol" },
        {
            value: "Abcdef1!",
            expected: true,
            scenario: "every requirement met at the minimum length",
        },
        {
            value: "Abcde1!",
            expected: false,
            scenario: "one character below the minimum length",
        },
    ])("returns $expected for $scenario", ({ value, expected }) => {
        expect(isStrongPassword(value)).toBe(expected);
    });

    it.each([
        { options: { requireLowercase: false }, value: "ABCDEFG1!" },
        { options: { requireUppercase: false }, value: "abcdefg1!" },
        { options: { requireNumber: false }, value: "Abcdefgh!" },
        { options: { requireSymbol: false }, value: "Abcdefg1h" },
    ])(
        "skips a requirement that is turned off: $options",
        ({ options, value }) => {
            expect(isStrongPassword({ value, ...options })).toBe(true);
        },
    );
});
