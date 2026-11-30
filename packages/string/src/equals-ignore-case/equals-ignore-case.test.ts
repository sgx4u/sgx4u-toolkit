import { describe, expect, it } from "vitest";
import { equalsIgnoreCase } from "./equals-ignore-case.js";
describe("equalsIgnoreCase", () => {
    it("ignores case and keeps accents", () => {
        expect(equalsIgnoreCase({ first: "A", second: "a" })).toBe(true);
        expect(equalsIgnoreCase({ first: "é", second: "e" })).toBe(false);
        expect(equalsIgnoreCase({ first: "É", second: "é" })).toBe(true);
        expect(
            equalsIgnoreCase({ first: "i", second: "İ", locale: "tr" }),
        ).toBe(true);
        expect(
            equalsIgnoreCase({ first: 1 as unknown as string, second: "a" }),
        ).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(equalsIgnoreCase(null as never)).toBe(false);
    });
    it.each([
        {
            input: { first: "", second: "a" },
            expected: false,
            scenario: "an empty string",
        },
        {
            input: { first: "👨‍👩‍👧", second: "a" },
            expected: false,
            scenario: "a family emoji grapheme",
        },
        {
            input: { first: "e\u0301", second: "a" },
            expected: false,
            scenario: "a combining mark",
        },
        {
            input: { first: "مرحبا", second: "a" },
            expected: false,
            scenario: "Arabic text",
        },
        {
            input: { first: "你好", second: "a" },
            expected: false,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(equalsIgnoreCase(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() =>
            equalsIgnoreCase({ first: "A", second: "a", locale: "" }),
        ).toThrow(RangeError);
        expect(() =>
            equalsIgnoreCase({ first: "A", second: "a", locale: 1 as never }),
        ).toThrow(TypeError);
    });
});
