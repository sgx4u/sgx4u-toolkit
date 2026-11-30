import { describe, expect, it } from "vitest";
import { maskCreditCard } from "./mask-credit-card.js";
describe("maskCreditCard", () => {
    it("keeps the last digits and the separators", () => {
        expect(maskCreditCard("4242 4242 4242 4242")).toBe(
            "**** **** **** 4242",
        );
        expect(maskCreditCard("no digits")).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(maskCreditCard(null as never)).toBeUndefined();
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
        expect(maskCreditCard(input)).toEqual(expected);
    });
});

describe("maskCreditCard mask character", () => {
    it("throws a RangeError for an empty mask character", () => {
        expect(() =>
            maskCreditCard({ value: "4242 4242", maskCharacter: "" }),
        ).toThrow(RangeError);
    });

    it("uses the given mask character", () => {
        expect(maskCreditCard({ value: "4242 4242", maskCharacter: "#" })).toBe(
            "#### 4242",
        );
    });
});
