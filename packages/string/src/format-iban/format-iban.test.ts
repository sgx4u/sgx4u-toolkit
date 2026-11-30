import { describe, expect, it } from "vitest";
import { formatIBAN } from "./format-iban.js";
describe("formatIBAN", () => {
    it("groups without checking the checksum", () => {
        expect(formatIBAN("GB82WEST12345698765432")).toBe(
            "GB82 WEST 1234 5698 7654 32",
        );
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(formatIBAN(null as never)).toBeUndefined();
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
            expected: "E",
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
        expect(formatIBAN(input)).toEqual(expected);
    });
});
