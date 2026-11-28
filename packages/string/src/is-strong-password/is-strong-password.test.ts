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
    it("accepts an empty string", () => {
        expect(typeof isStrongPassword("")).toBe("boolean");
    });
    it("accepts a family emoji grapheme", () => {
        expect(typeof isStrongPassword("👨‍👩‍👧")).toBe("boolean");
    });
    it("accepts a combining mark", () => {
        expect(typeof isStrongPassword("e\u0301")).toBe("boolean");
    });
    it("accepts Arabic text", () => {
        expect(typeof isStrongPassword("مرحبا")).toBe("boolean");
    });
    it("accepts CJK text", () => {
        expect(typeof isStrongPassword("你好")).toBe("boolean");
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
