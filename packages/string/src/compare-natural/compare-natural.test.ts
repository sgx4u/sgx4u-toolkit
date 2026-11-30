import { describe, expect, it } from "vitest";
import { compareNatural } from "./compare-natural.js";
describe("compareNatural", () => {
    it("sorts digit runs numerically", () => {
        expect(
            compareNatural({ first: "a2", second: "a10", locale: "en-US" }),
        ).toBe(-1);
        expect(
            compareNatural({ first: 1 as unknown as string, second: "a" }),
        ).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(compareNatural(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { first: "", second: "a10" },
            expected: -1,
            scenario: "an empty string",
        },
        {
            input: { first: "👨‍👩‍👧", second: "a10" },
            expected: -1,
            scenario: "a family emoji grapheme",
        },
        {
            input: { first: "e\u0301", second: "a10" },
            expected: 1,
            scenario: "a combining mark",
        },
        {
            input: { first: "مرحبا", second: "a10" },
            expected: 1,
            scenario: "Arabic text",
        },
        {
            input: { first: "你好", second: "a10" },
            expected: 1,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(compareNatural(input)).toEqual(expected);
    });
});
