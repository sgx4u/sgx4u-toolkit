import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { toLowerCase } from "./to-lower-case.js";

describe("toLowerCase", () => {
    it("converts case and honors Turkish", () => {
        expect(toLowerCase("Hello")).toBe("Hello".toLocaleLowerCase());
        expect(toLowerCase({ value: "I", locale: "tr-TR" })).toBe("ı");
        expect(toLowerCase("")).toBe("");
        expect(toLowerCase(null as unknown as string)).toBeUndefined();
        expect(() => toLowerCase({ value: "a", locale: "" })).toThrow(
            RangeError,
        );
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(toLowerCase(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: "",
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: "👨\u200d👩\u200d👧",
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: "e\u0301",
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: "مرحبا",
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: "你好",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(toLowerCase(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() => toLowerCase({ value: "a", locale: "" })).toThrow(
            RangeError,
        );
        expect(() => toLowerCase({ value: "a", locale: 1 as never })).toThrow(
            TypeError,
        );
    });
    it("is idempotent for a safe alphabet", () => {
        fc.assert(
            fc.property(
                fc.string({
                    unit: fc.constantFrom(..."abc -_"),
                    maxLength: 24,
                }),
                (value) => {
                    const once = toLowerCase(value);
                    if (typeof once !== "string") {
                        throw new Error("expected a string");
                    }
                    expect(toLowerCase(once)).toBe(once);
                },
            ),
            { numRuns: 20, seed: 20_261_130 },
        );
    });
});

describe("toLowerCase locale argument", () => {
    it.each([
        { locale: undefined, expected: "i", scenario: "no locale" },
        { locale: "en-US", expected: "i", scenario: "an English locale" },
        { locale: "tr-TR", expected: "ı", scenario: "a Turkish locale" },
        {
            locale: ["tr-TR", "en"],
            expected: "ı",
            scenario: "a list starting with a Turkish locale",
        },
        {
            locale: ["en", "tr-TR"],
            expected: "i",
            scenario: "a list starting with an English locale",
        },
    ])("lowercases I using $scenario", ({ locale, expected }) => {
        expect(toLowerCase({ value: "I", locale } as never)).toBe(expected);
    });

    it.each([
        {
            locale: "",
            errorClass: RangeError,
            message:
                'toLowerCase: expected "locale" to be a non-empty string, but received "".',
            scenario: "an empty string",
        },
        {
            locale: [],
            errorClass: RangeError,
            message:
                'toLowerCase: expected "locale" to be a non-empty list of language tags, but received an array of length 0.',
            scenario: "an empty list",
        },
        {
            locale: [""],
            errorClass: RangeError,
            message:
                'toLowerCase: expected "locale[0]" to be a non-empty string, but received "".',
            scenario: "a list with an empty string",
        },
        {
            locale: [1],
            errorClass: TypeError,
            message:
                'toLowerCase: expected "locale[0]" to be a string, but received 1.',
            scenario: "a list with a number",
        },
        {
            locale: 1,
            errorClass: TypeError,
            message:
                'toLowerCase: expected "locale" to be a string or a list of strings, but received 1.',
            scenario: "a number",
        },
        {
            locale: {},
            errorClass: TypeError,
            message:
                'toLowerCase: expected "locale" to be a string or a list of strings, but received an object.',
            scenario: "an object",
        },
    ])("throws for $scenario", ({ locale, errorClass, message }) => {
        expect(() =>
            toLowerCase({ value: "A", locale: locale as never }),
        ).toThrow(errorClass);
        expect(() =>
            toLowerCase({ value: "A", locale: locale as never }),
        ).toThrow(message);
    });
});
