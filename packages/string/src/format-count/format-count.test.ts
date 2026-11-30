import { describe, expect, it } from "vitest";
import { formatCount } from "./format-count.js";
describe("formatCount", () => {
    it("formats the number and the noun", () => {
        expect(formatCount({ value: "apple", count: 1, locale: "en" })).toBe(
            "1 apple",
        );
        expect(formatCount({ value: "apple", count: 2, locale: "en" })).toBe(
            "2 apples",
        );
    });
});

describe("unicode and invalid input", () => {
    it("throws when null is passed in place of the options", () => {
        expect(() => formatCount(null as never)).toThrow(TypeError);
    });
    it.each([
        {
            input: { value: "", count: 2 },
            expected: "2 s",
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧", count: 2 },
            expected: "2 👨\u200d👩\u200d👧s",
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301", count: 2 },
            expected: "2 e\u0301s",
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا", count: 2 },
            expected: "2 مرحباs",
            scenario: "Arabic text",
        },
        {
            input: { value: "你好", count: 2 },
            expected: "2 你好s",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(formatCount(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() =>
            formatCount({ value: "apple", count: 2, locale: "" }),
        ).toThrow(RangeError);
        expect(() =>
            formatCount({ value: "apple", count: 2, locale: 1 as never }),
        ).toThrow(TypeError);
    });
});

describe("formatCount with a non-string noun", () => {
    it("returns undefined", () => {
        expect(formatCount({ value: 5 as never, count: 2 })).toBeUndefined();
    });
});

describe("formatCount counts and locale", () => {
    it.each([
        { count: 1, expected: "1 cat", scenario: "one" },
        { count: 2, expected: "2 cats", scenario: "more than one" },
    ])("formats $scenario with the noun", ({ count, expected }) => {
        expect(formatCount({ value: "cat", count, locale: "en" })).toBe(
            expected,
        );
    });

    it("throws a TypeError when the count is text", () => {
        expect(() =>
            formatCount({ value: "cat", count: "2" as never }),
        ).toThrow(TypeError);
    });

    it("throws a RangeError for a non-English locale", () => {
        expect(() =>
            formatCount({ value: "cat", count: 2, locale: "fr" }),
        ).toThrow(RangeError);
    });

    it("uses English when the locale is omitted", () => {
        expect(formatCount({ value: "cat", count: 2 })).toBe("2 cats");
    });
});
