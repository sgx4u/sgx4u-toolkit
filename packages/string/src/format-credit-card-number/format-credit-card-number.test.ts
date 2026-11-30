import { describe, expect, it } from "vitest";
import { formatCreditCardNumber } from "./format-credit-card-number.js";
describe("formatCreditCardNumber", () => {
    it("groups digits", () => {
        expect(formatCreditCardNumber("4242424242424242")).toBe(
            "4242 4242 4242 4242",
        );
        expect(formatCreditCardNumber("no")).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(formatCreditCardNumber(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: undefined,
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: undefined,
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: undefined,
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: undefined,
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: undefined,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(formatCreditCardNumber(input)).toEqual(expected);
    });
});
