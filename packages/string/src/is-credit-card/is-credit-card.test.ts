import { describe, expect, it } from "vitest";
import { isCreditCard } from "./is-credit-card.js";
describe("isCreditCard", () => {
    it("accepts the Visa test number", () => {
        expect(isCreditCard("4242424242424242")).toBe(true);
        expect(isCreditCard("4242-4242-4242-4242")).toBe(true);
        expect(isCreditCard("4242424242424243")).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isCreditCard(null as never)).toBe(false);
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
        expect(isCreditCard(input)).toEqual(expected);
    });
});

describe("isCreditCard generic issuers", () => {
    it("accepts a Luhn number from an issuer with no length rule", () => {
        expect(isCreditCard("3530111333300000")).toBe(true);
    });
});

describe("isCreditCard issuer length rules", () => {
    it.each([
        {
            value: "4000000000000002",
            expected: true,
            scenario: "a 16 digit Visa",
        },
        { value: "4000000000006", expected: true, scenario: "a 13 digit Visa" },
        {
            value: "4000000000000000006",
            expected: true,
            scenario: "a 19 digit Visa",
        },
        {
            value: "5100000000000008",
            expected: true,
            scenario: "a Mastercard in the 51 to 55 range",
        },
        {
            value: "5555555555554444",
            expected: true,
            scenario: "a Mastercard whose doubled digits exceed nine",
        },
        {
            value: "2221000000000009",
            expected: true,
            scenario: "a Mastercard in the 2221 to 2720 range",
        },
        {
            value: "340000000000009",
            expected: true,
            scenario: "a 15 digit American Express",
        },
        {
            value: "3400000000000000",
            expected: false,
            scenario: "a 16 digit American Express",
        },
        {
            value: "6011000000000004",
            expected: true,
            scenario: "a Discover starting with 6011",
        },
        {
            value: "6500000000000002",
            expected: true,
            scenario: "a Discover starting with 65",
        },
        {
            value: "6440000000000005",
            expected: true,
            scenario: "a Discover starting with 644",
        },
        {
            value: "6200000000000005",
            expected: true,
            scenario: "a 16 digit UnionPay",
        },
        {
            value: "6200000000000000000",
            expected: true,
            scenario: "a 19 digit UnionPay",
        },
        {
            value: "123",
            expected: false,
            scenario: "a number that is too short",
        },
    ])("returns $expected for $scenario", ({ value, expected }) => {
        expect(isCreditCard(value)).toBe(expected);
    });

    it("returns false for a number", () => {
        expect(isCreditCard(1 as never)).toBe(false);
    });
});
