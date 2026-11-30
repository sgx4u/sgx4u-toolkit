import { describe, expect, it } from "vitest";
import { getExcerpt } from "./get-excerpt.js";

describe("getExcerpt", () => {
    it("keeps short text and cuts long text on a word", () => {
        expect(getExcerpt("Hi")).toBe("Hi");
        expect(
            getExcerpt({ value: "The quick brown fox", maximumLength: 12 }),
        ).toBe("The quick\u2026");
        expect(
            getExcerpt({
                value: "The quick brown fox",
                maximumLength: 12,
                breakOnWord: false,
            }),
        ).toBe("The quick b\u2026");
        expect(getExcerpt(null as never)).toBeUndefined();
    });

    it("rejects a non-positive maximum length", () => {
        expect(() => getExcerpt({ value: "a", maximumLength: 0 })).toThrow(
            RangeError,
        );
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(getExcerpt(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { value: "", maximumLength: 12 },
            expected: "",
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧", maximumLength: 12 },
            expected: "👨\u200d👩\u200d👧",
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301", maximumLength: 12 },
            expected: "e\u0301",
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا", maximumLength: 12 },
            expected: "مرحبا",
            scenario: "Arabic text",
        },
        {
            input: { value: "你好", maximumLength: 12 },
            expected: "你好",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(getExcerpt(input)).toEqual(expected);
    });
});

describe("getExcerpt cutting rules", () => {
    it.each([
        {
            value: "hello world foo",
            maximumLength: 8,
            breakOnWord: true,
            omission: "\u2026",
            expected: "hello\u2026",
            scenario: "a cut inside a word backs up to the previous word",
        },
        {
            value: "hello world foo bar",
            maximumLength: 12,
            breakOnWord: true,
            omission: "\u2026",
            expected: "hello world\u2026",
            scenario: "a cut that lands on a word boundary",
        },
        {
            value: "hello world",
            maximumLength: 7,
            breakOnWord: true,
            omission: "\u2026",
            expected: "hello\u2026",
            scenario: "a cut that ends in white space",
        },
        {
            value: "hello world",
            maximumLength: 8,
            breakOnWord: false,
            omission: "\u2026",
            expected: "hello w\u2026",
            scenario: "a cut inside a word when word breaking is off",
        },
        {
            value: "abcdefghij",
            maximumLength: 5,
            breakOnWord: true,
            omission: "\u2026",
            expected: "abcd\u2026",
            scenario: "a cut inside a single long word",
        },
        {
            value: "hello world",
            maximumLength: 2,
            breakOnWord: true,
            omission: "....",
            expected: "..",
            scenario: "an omission longer than the maximum length",
        },
    ])(
        "returns $expected for $scenario",
        ({ value, maximumLength, breakOnWord, omission, expected }) => {
            expect(
                getExcerpt({ value, maximumLength, breakOnWord, omission }),
            ).toBe(expected);
        },
    );
});

describe("getExcerpt word boundary", () => {
    it("cuts at a word boundary and adds an ellipsis", () => {
        expect(
            getExcerpt({
                value: "hello world",
                maximumLength: 8,
                breakOnWord: true,
            }),
        ).toBe("hello…");
    });
});
