import { describe, expect, it } from "vitest";
import { isE164 } from "./is-e164.js";
describe("isE164", () => {
    it("checks the shape", () => {
        expect(isE164("+14155552671")).toBe(true);
        expect(isE164("123")).toBe(false);
        expect(isE164(null)).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isE164(null as never)).toBe(false);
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
        expect(isE164(input)).toEqual(expected);
    });
});
