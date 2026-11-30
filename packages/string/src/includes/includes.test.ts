import { describe, expect, it } from "vitest";
import { includes } from "./includes.js";
describe("includes", () => {
    it("searches", () => {
        expect(includes({ value: "hello", search: "ell" })).toBe(true);
        expect(
            includes({ value: "hello", search: "ELL", ignoreCase: true }),
        ).toBe(true);
        expect(includes({ value: "hello", search: "x" })).toBe(false);
        expect(includes({ value: 1 as unknown as string, search: "a" })).toBe(
            false,
        );
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(includes(null as never)).toBe(false);
    });
    it.each([
        {
            input: { value: "", search: "ell" },
            expected: false,
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧", search: "ell" },
            expected: false,
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301", search: "ell" },
            expected: false,
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا", search: "ell" },
            expected: false,
            scenario: "Arabic text",
        },
        {
            input: { value: "你好", search: "ell" },
            expected: false,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(includes(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() =>
            includes({ value: "hello", search: "ell", locale: "" }),
        ).toThrow(RangeError);
        expect(() =>
            includes({ value: "hello", search: "ell", locale: 1 as never }),
        ).toThrow(TypeError);
    });
});

describe("includes case folding", () => {
    it.each([
        {
            value: "A",
            search: "a",
            ignoreCase: true,
            locale: ["tr-TR"] as string[] | undefined,
            expected: true,
            scenario: "ignoring case with a locale list",
        },
        {
            value: "A",
            search: "a",
            ignoreCase: false,
            locale: undefined,
            expected: false,
            scenario: "respecting case without a locale",
        },
        {
            value: "I",
            search: "ı",
            ignoreCase: true,
            locale: "tr-TR" as string | string[] | undefined,
            expected: true,
            scenario: "folding Turkish dotless i with a Turkish locale",
        },
        {
            value: "I",
            search: "ı",
            ignoreCase: true,
            locale: "en" as string | string[] | undefined,
            expected: false,
            scenario: "not folding Turkish dotless i with an English locale",
        },
    ])(
        "finds $scenario as $expected",
        ({ value, search, ignoreCase, locale, expected }) => {
            expect(includes({ value, search, ignoreCase, locale })).toBe(
                expected,
            );
        },
    );
});
