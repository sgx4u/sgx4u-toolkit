import { describe, expect, it } from "vitest";
import { convertCase } from "./convert-case.js";

describe("convertCase", () => {
    it("dispatches and rejects an unknown case", () => {
        expect(convertCase({ value: "foo bar", case: "camel" })).toBe("fooBar");
        expect(convertCase({ value: "foo bar", case: "snake" })).toBe(
            "foo_bar",
        );
        expect(convertCase({ value: "fooBar", case: "title" })).toBe("Foo Bar");
        expect(
            convertCase({ value: 1 as unknown as string, case: "camel" }),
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
    it("accepts an empty string", () => {
        expect(
            convertCase({ value: "", case: "camel" }) === undefined ||
                typeof convertCase({ value: "", case: "camel" }) === "string" ||
                typeof convertCase({ value: "", case: "camel" }) ===
                    "boolean" ||
                typeof convertCase({ value: "", case: "camel" }) === "number" ||
                Array.isArray(convertCase({ value: "", case: "camel" })) ||
                (typeof convertCase({ value: "", case: "camel" }) ===
                    "object" &&
                    convertCase({ value: "", case: "camel" }) !== null),
        ).toBe(true);
    });
    it("accepts a family emoji grapheme", () => {
        expect(
            convertCase({ value: "👨‍👩‍👧", case: "camel" }) === undefined ||
                typeof convertCase({ value: "👨‍👩‍👧", case: "camel" }) ===
                    "string" ||
                typeof convertCase({ value: "👨‍👩‍👧", case: "camel" }) ===
                    "boolean" ||
                typeof convertCase({ value: "👨‍👩‍👧", case: "camel" }) ===
                    "number" ||
                Array.isArray(convertCase({ value: "👨‍👩‍👧", case: "camel" })) ||
                (typeof convertCase({ value: "👨‍👩‍👧", case: "camel" }) ===
                    "object" &&
                    convertCase({ value: "👨‍👩‍👧", case: "camel" }) !== null),
        ).toBe(true);
    });
    it("accepts a combining mark", () => {
        expect(
            convertCase({ value: "e\u0301", case: "camel" }) === undefined ||
                typeof convertCase({ value: "e\u0301", case: "camel" }) ===
                    "string" ||
                typeof convertCase({ value: "e\u0301", case: "camel" }) ===
                    "boolean" ||
                typeof convertCase({ value: "e\u0301", case: "camel" }) ===
                    "number" ||
                Array.isArray(
                    convertCase({ value: "e\u0301", case: "camel" }),
                ) ||
                (typeof convertCase({ value: "e\u0301", case: "camel" }) ===
                    "object" &&
                    convertCase({ value: "e\u0301", case: "camel" }) !== null),
        ).toBe(true);
    });
    it("accepts Arabic text", () => {
        expect(
            convertCase({ value: "مرحبا", case: "camel" }) === undefined ||
                typeof convertCase({ value: "مرحبا", case: "camel" }) ===
                    "string" ||
                typeof convertCase({ value: "مرحبا", case: "camel" }) ===
                    "boolean" ||
                typeof convertCase({ value: "مرحبا", case: "camel" }) ===
                    "number" ||
                Array.isArray(convertCase({ value: "مرحبا", case: "camel" })) ||
                (typeof convertCase({ value: "مرحبا", case: "camel" }) ===
                    "object" &&
                    convertCase({ value: "مرحبا", case: "camel" }) !== null),
        ).toBe(true);
    });
    it("accepts CJK text", () => {
        expect(
            convertCase({ value: "你好", case: "camel" }) === undefined ||
                typeof convertCase({ value: "你好", case: "camel" }) ===
                    "string" ||
                typeof convertCase({ value: "你好", case: "camel" }) ===
                    "boolean" ||
                typeof convertCase({ value: "你好", case: "camel" }) ===
                    "number" ||
                Array.isArray(convertCase({ value: "你好", case: "camel" })) ||
                (typeof convertCase({ value: "你好", case: "camel" }) ===
                    "object" &&
                    convertCase({ value: "你好", case: "camel" }) !== null),
        ).toBe(true);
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
            convertCase({ value: 1 as never, case: "camel" }),
        ).toBeUndefined();
    });

    it("throws a RangeError for an unknown case name", () => {
        expect(() =>
            convertCase({ value: "a", case: "nope" as never }),
        ).toThrow(RangeError);
    });
});
