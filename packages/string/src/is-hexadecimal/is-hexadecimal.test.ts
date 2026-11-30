import { describe, expect, it } from "vitest";
import { isHexadecimal } from "./is-hexadecimal.js";

describe("isHexadecimal", () => {
    it("rejects a prefix, an empty string, and non-strings", () => {
        expect(isHexadecimal("deadBEEF")).toBe(true);
        expect(isHexadecimal("")).toBe(false);
        expect(isHexadecimal("0x1")).toBe(false);
        expect(isHexadecimal(null)).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isHexadecimal(null as never)).toBe(false);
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
        expect(isHexadecimal(input)).toEqual(expected);
    });
});
