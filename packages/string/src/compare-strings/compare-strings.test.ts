import { describe, expect, it } from "vitest";
import { compareStrings } from "./compare-strings.js";
describe("compareStrings", () => {
    it("orders strings and can collate numbers", () => {
        expect(compareStrings({ first: "a", second: "b" })).toBe(-1);
        expect(compareStrings({ first: "a", second: "a" })).toBe(0);
        expect(
            compareStrings({
                first: "a2",
                second: "a10",
                numeric: true,
                locale: "en-US",
            }),
        ).toBe(-1);
        expect(
            compareStrings({
                first: "a2",
                second: "a10",
                numeric: false,
                locale: "en-US",
            }),
        ).toBe(1);
        expect(
            compareStrings({ first: "ö", second: "z", locale: "de-DE" }),
        ).toBe(-1);
        expect(compareStrings({ first: "ö", second: "z", locale: "sv" })).toBe(
            1,
        );
        expect(
            compareStrings({ first: 1 as unknown as string, second: "a" }),
        ).toBeUndefined();
        expect(() =>
            compareStrings({
                first: "a",
                second: "b",
                sensitivity: "nope" as "base",
            }),
        ).toThrow(RangeError);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(compareStrings(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { first: "", second: "b" },
            expected: -1,
            scenario: "an empty string",
        },
        {
            input: { first: "👨‍👩‍👧", second: "b" },
            expected: -1,
            scenario: "a family emoji grapheme",
        },
        {
            input: { first: "e\u0301", second: "b" },
            expected: 1,
            scenario: "a combining mark",
        },
        {
            input: { first: "مرحبا", second: "b" },
            expected: 1,
            scenario: "Arabic text",
        },
        {
            input: { first: "你好", second: "b" },
            expected: 1,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(compareStrings(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() =>
            compareStrings({ first: "a", second: "b", locale: "" }),
        ).toThrow(RangeError);
        expect(() =>
            compareStrings({ first: "a", second: "b", locale: 1 as never }),
        ).toThrow(TypeError);
    });
});
