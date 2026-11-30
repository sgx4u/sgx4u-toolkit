import { describe, expect, it } from "vitest";
import { convertCase } from "./convert-case.js";

describe("convertCase", () => {
    it("dispatches and rejects an unknown case", () => {
        expect(convertCase({ value: "foo bar", case: "camel" as const })).toBe(
            "fooBar",
        );
        expect(convertCase({ value: "foo bar", case: "snake" })).toBe(
            "foo_bar",
        );
        expect(convertCase({ value: "fooBar", case: "title" })).toBe("Foo Bar");
        expect(
            convertCase({
                value: 1 as unknown as string,
                case: "camel" as const,
            }),
        ).toBeUndefined();
        expect(() =>
            convertCase({ value: "a", case: "foo" as "camel" }),
        ).toThrow(RangeError);
        expect(() =>
            convertCase({
                value: "a",
                case: "camel",
                style: "nope" as "apa",
            }),
        ).toThrow(RangeError);
        expect(
            convertCase({ value: "I", case: "lower", locale: "tr-TR" }),
        ).toBe("ı");
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(convertCase(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { value: "", case: "camel" as const },
            expected: "",
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧", case: "camel" as const },
            expected: "👨\u200d👩\u200d👧",
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301", case: "camel" as const },
            expected: "e\u0301",
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا", case: "camel" as const },
            expected: "مرحبا",
            scenario: "Arabic text",
        },
        {
            input: { value: "你好", case: "camel" as const },
            expected: "你好",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(convertCase(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() =>
            convertCase({ value: "foo bar", case: "camel", locale: "" }),
        ).toThrow(RangeError);
        expect(() =>
            convertCase({
                value: "foo bar",
                case: "camel",
                locale: 1 as never,
            }),
        ).toThrow(TypeError);
    });
});

describe("convertCase option reading", () => {
    it("throws a TypeError when the case is missing", () => {
        expect(() =>
            convertCase({ value: "a" } as unknown as {
                value: string;
                case: "camel";
            }),
        ).toThrow(TypeError);
    });

    it.each([
        { smallWords: "of" as never, scenario: "smallWords is a string" },
        { smallWords: [1] as never, scenario: "smallWords holds a non-string" },
    ])("throws a TypeError when $scenario", ({ smallWords }) => {
        expect(() =>
            convertCase({ value: "a", case: "title", smallWords }),
        ).toThrow(TypeError);
    });

    it("passes a list of small words to title case", () => {
        expect(
            convertCase({
                value: "war of peace",
                case: "title",
                style: "apa",
                smallWords: ["of"],
            }),
        ).toBe("War of Peace");
    });

    it("passes the locale to title case", () => {
        expect(
            convertCase({ value: "istanbul", case: "title", locale: "tr" }),
        ).toBe("İstanbul");
    });

    it("keeps consecutive uppercase letters when asked", () => {
        expect(
            convertCase({
                value: "foo-BAR",
                case: "camel",
                keepConsecutiveUppercase: true,
                locale: "en",
            }),
        ).toBe("fooBAR");
    });

    it("merges letters and digits when asked", () => {
        expect(
            convertCase({
                value: "V1.2",
                case: "camel",
                mergeAmbiguousCharacters: true,
            }),
        ).toBe("v12");
    });

    it("passes the locale to lower case", () => {
        expect(convertCase({ value: "I", case: "lower", locale: "tr" })).toBe(
            "ı",
        );
    });
});

describe("convertCase every case name", () => {
    it.each([
        { caseName: "camel", expected: "fooBar" },
        { caseName: "pascal", expected: "FooBar" },
        { caseName: "snake", expected: "foo_bar" },
        { caseName: "kebab", expected: "foo-bar" },
        { caseName: "constant", expected: "FOO_BAR" },
        { caseName: "dot", expected: "foo.bar" },
        { caseName: "path", expected: "foo/bar" },
        { caseName: "train", expected: "Foo-Bar" },
        { caseName: "pascal-snake", expected: "Foo_Bar" },
        { caseName: "sentence", expected: "Foo bar" },
        { caseName: "title", expected: "Foo Bar" },
        { caseName: "capital", expected: "Foo Bar" },
        { caseName: "no-case", expected: "foo bar" },
        { caseName: "lower", expected: "foo bar" },
        { caseName: "upper", expected: "FOO BAR" },
    ] as const)(
        'converts "foo bar" to $expected for the $caseName case',
        ({ caseName, expected }) => {
            expect(convertCase({ value: "foo bar", case: caseName })).toBe(
                expected,
            );
        },
    );

    it("returns undefined when the value is not a string", () => {
        expect(
            convertCase({ value: 1 as never, case: "camel" as const }),
        ).toBeUndefined();
    });

    it("throws a RangeError for an unknown case name", () => {
        expect(() =>
            convertCase({ value: "a", case: "nope" as never }),
        ).toThrow(RangeError);
    });
});
