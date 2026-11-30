import { describe, expect, it } from "vitest";
import { equalsString } from "./equals-string.js";
describe("equalsString", () => {
    it("compares with a collator", () => {
        expect(equalsString({ first: "a", second: "a" })).toBe(true);
        expect(
            equalsString({ first: "a", second: "A", sensitivity: "accent" }),
        ).toBe(true);
        expect(
            equalsString({
                first: "café",
                second: "CAFÉ",
                sensitivity: "accent",
            }),
        ).toBe(true);
        expect(
            equalsString({
                first: "café",
                second: "cafe",
                sensitivity: "accent",
            }),
        ).toBe(false);
        expect(equalsString({ first: "a", second: "b" })).toBe(false);
        expect(
            equalsString({ first: 1 as unknown as string, second: "a" }),
        ).toBe(false);
        expect(() =>
            equalsString({
                first: "a",
                second: "a",
                sensitivity: "nope" as "base",
            }),
        ).toThrow(RangeError);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(equalsString(null as never)).toBe(false);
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
        expect(equalsString(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() =>
            equalsString({ first: "a", second: "a", locale: "" }),
        ).toThrow(RangeError);
        expect(() =>
            equalsString({ first: "a", second: "a", locale: 1 as never }),
        ).toThrow(TypeError);
    });
});
