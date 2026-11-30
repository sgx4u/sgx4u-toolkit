import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { toKebabCase } from "./to-kebab-case.js";

describe("toKebabCase", () => {
    it("separates words with hyphens", () => {
        expect(toKebabCase("XMLHttpRequest")).toBe("xml-http-request");
        expect(toKebabCase("foo bar")).toBe("foo-bar");
        expect(toKebabCase("")).toBe("");
        expect(toKebabCase(null as never)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(toKebabCase(null as never)).toBeUndefined();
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
        expect(toKebabCase(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() => toKebabCase({ value: "a", locale: "" })).toThrow(
            RangeError,
        );
        expect(() => toKebabCase({ value: "a", locale: 1 as never })).toThrow(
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
                    const once = toKebabCase(value);
                    if (typeof once !== "string") {
                        throw new Error("expected a string");
                    }
                    expect(toKebabCase(once)).toBe(once);
                },
            ),
            { numRuns: 20, seed: 20_261_130 },
        );
    });
});

describe("toKebabCase invalid value", () => {
    it("returns undefined for a number", () => {
        expect(toKebabCase(1 as never)).toBeUndefined();
    });
});

describe("toKebabCase acronyms and digits", () => {
    it.each([
        {
            value: "XMLHttpRequest",
            expected: "xml-http-request",
            scenario: "an acronym followed by a word",
        },
        { value: "v1.2", expected: "v-1-2", scenario: "digits split by a dot" },
    ])("converts $scenario", ({ value, expected }) => {
        expect(toKebabCase(value)).toBe(expected);
    });
});
