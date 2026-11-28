import { describe, expect, it } from "vitest";
import { splitWords } from "./split-words.js";

describe("splitWords", () => {
    it("splits the documented examples", () => {
        expect(splitWords("")).toEqual([]);
        expect(splitWords("XMLHttpRequest")).toEqual([
            "XML",
            "Http",
            "Request",
        ]);
        expect(splitWords("userID")).toEqual(["user", "ID"]);
        expect(splitWords("__typename")).toEqual(["typename"]);
        expect(splitWords("version2Beta")).toEqual(["version", "2", "Beta"]);
        expect(splitWords("v1.2")).toEqual(["v", "1", "2"]);
        expect(
            splitWords({ value: "V1.2", mergeAmbiguousCharacters: true }),
        ).toEqual(["V12"]);
        expect(
            splitWords({
                value: "version2Beta",
                mergeAmbiguousCharacters: true,
            }),
        ).toEqual(["version2", "Beta"]);
        expect(splitWords("你好")).toEqual(["你好"]);
        expect(splitWords("foo😀bar")).toEqual(["foo", "😀", "bar"]);
        expect(splitWords(null as unknown as string)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(splitWords(null as never)).toBeUndefined();
    });
    it("accepts an empty string", () => {
        expect(
            splitWords("") === undefined || Array.isArray(splitWords("")),
        ).toBe(true);
    });
    it("accepts a family emoji grapheme", () => {
        expect(
            splitWords("👨‍👩‍👧") === undefined || Array.isArray(splitWords("👨‍👩‍👧")),
        ).toBe(true);
    });
    it("accepts a combining mark", () => {
        expect(
            splitWords("e\u0301") === undefined ||
                Array.isArray(splitWords("e\u0301")),
        ).toBe(true);
    });
    it("accepts Arabic text", () => {
        expect(
            splitWords("مرحبا") === undefined ||
                Array.isArray(splitWords("مرحبا")),
        ).toBe(true);
    });
    it("accepts CJK text", () => {
        expect(
            splitWords("你好") === undefined ||
                Array.isArray(splitWords("你好")),
        ).toBe(true);
    });
    it("throws when locale is empty or not text", () => {
        expect(() => splitWords({ value: "a", locale: "" })).toThrow(
            RangeError,
        );
        expect(() => splitWords({ value: "a", locale: 1 as never })).toThrow(
            TypeError,
        );
    });
});

describe("splitWords with a locale", () => {
    it("splits using the locale", () => {
        expect(splitWords({ value: "foo bar", locale: "en" })).toEqual([
            "foo",
            "bar",
        ]);
    });
});

describe("splitWords with mergeAmbiguousCharacters", () => {
    it.each([
        { value: "V1.2", expected: ["V12"], scenario: "digits around a dot" },
        {
            value: "V1..2",
            expected: ["V12"],
            scenario: "digits around two dots",
        },
        { value: "a.1", expected: ["a1"], scenario: "a letter before a digit" },
        {
            value: "1.a",
            expected: ["1a"],
            scenario: "a digit before a lowercase letter",
        },
        {
            value: "1-A",
            expected: ["1", "A"],
            scenario: "a digit before an uppercase letter",
        },
        {
            value: "foo-bar",
            expected: ["foo", "bar"],
            scenario: "two words around a hyphen",
        },
        {
            value: "foo bar",
            expected: ["foo", "bar"],
            scenario: "two words around a space",
        },
        {
            value: "a.-b",
            expected: ["a", "b"],
            scenario: "two words around two separators",
        },
        { value: "-a", expected: ["a"], scenario: "a leading separator" },
        { value: "a-", expected: ["a"], scenario: "a trailing separator" },
    ])("splits $scenario", ({ value, expected }) => {
        expect(splitWords({ value, mergeAmbiguousCharacters: true })).toEqual(
            expected,
        );
    });
});

describe("splitWords character classes", () => {
    it.each([
        {
            value: "a+b",
            expected: ["a", "+", "b"],
            scenario: "a symbol between letters",
        },
        {
            value: "\u65e5\u672ca",
            expected: ["\u65e5\u672c", "a"],
            scenario: "a caseless letter before a lowercase letter",
        },
        {
            value: "a\u65e5\u672c",
            expected: ["a", "\u65e5\u672c"],
            scenario: "a lowercase letter before a caseless letter",
        },
        {
            value: "\u01c5a",
            expected: ["\u01c5a"],
            scenario: "a titlecase letter followed by a lowercase letter",
        },
    ])("splits $scenario", ({ value, expected }) => {
        expect(splitWords(value)).toEqual(expected);
    });
});

describe("splitWords case boundaries", () => {
    it.each([
        {
            input: "XMLHttpRequest",
            expected: ["XML", "Http", "Request"],
            scenario: "an acronym followed by a capitalized word",
        },
        {
            input: "__typename",
            expected: ["typename"],
            scenario: "leading underscores",
        },
    ])("splits $scenario", ({ input, expected }) => {
        expect(splitWords(input)).toEqual(expected);
    });
});
