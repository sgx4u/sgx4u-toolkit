import { describe, expect, it } from "vitest";
import { matches } from "./matches.js";
describe("matches", () => {
    it("tests a literal or a regular expression", () => {
        expect(matches({ value: "hello", pattern: "ell" })).toBe(true);
        expect(matches({ value: "hello", pattern: /h.llo/u })).toBe(true);
        expect(matches({ value: 1 as never, pattern: "a" })).toBe(false);
        expect(() => matches({ value: "a", pattern: 1 as never })).toThrow(
            TypeError,
        );
        const expression = /a/g;
        expression.lastIndex = 1;
        expect(matches({ value: "a", pattern: expression })).toBe(true);
        expect(expression.lastIndex).toBe(1);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(matches(null as never)).toBe(false);
    });
    it.each([
        {
            input: { value: "", pattern: "ell" },
            expected: false,
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧", pattern: "ell" },
            expected: false,
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301", pattern: "ell" },
            expected: false,
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا", pattern: "ell" },
            expected: false,
            scenario: "Arabic text",
        },
        {
            input: { value: "你好", pattern: "ell" },
            expected: false,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(matches(input)).toEqual(expected);
    });
});
