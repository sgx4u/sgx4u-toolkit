import { describe, expect, it } from "vitest";
import { equalsNormalized } from "./equals-normalized.js";
describe("equalsNormalized", () => {
    it("normalizes before comparing", () => {
        expect(equalsNormalized({ first: "é", second: "e\u0301" })).toBe(true);
        expect(equalsNormalized({ first: "a", second: "b" })).toBe(false);
        expect(
            equalsNormalized({ first: 1 as unknown as string, second: "a" }),
        ).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(equalsNormalized(null as never)).toBe(false);
    });
    it.each([
        {
            input: { first: "", second: "e\u0301" },
            expected: false,
            scenario: "an empty string",
        },
        {
            input: { first: "👨‍👩‍👧", second: "e\u0301" },
            expected: false,
            scenario: "a family emoji grapheme",
        },
        {
            input: { first: "e\u0301", second: "e\u0301" },
            expected: true,
            scenario: "a combining mark",
        },
        {
            input: { first: "مرحبا", second: "e\u0301" },
            expected: false,
            scenario: "Arabic text",
        },
        {
            input: { first: "你好", second: "e\u0301" },
            expected: false,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(equalsNormalized(input)).toEqual(expected);
    });
});
