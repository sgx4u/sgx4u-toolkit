import { describe, expect, it } from "vitest";
import { toSentenceCase } from "./to-sentence-case.js";

describe("toSentenceCase", () => {
    it("converts words", () => {
        expect(toSentenceCase("fooBar")).toBe("Foo bar");
        expect(toSentenceCase("")).toBe("");
        expect(toSentenceCase(null as unknown as string)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(toSentenceCase(null as never)).toBeUndefined();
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
            expected: "E\u0301",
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
        expect(toSentenceCase(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() => toSentenceCase({ value: "a", locale: "" })).toThrow(
            RangeError,
        );
        expect(() =>
            toSentenceCase({ value: "a", locale: 1 as never }),
        ).toThrow(TypeError);
    });
});

describe("toSentenceCase with a locale", () => {
    it("uses the locale when converting", () => {
        expect(toSentenceCase({ value: "hello world", locale: "en" })).toBe(
            "Hello world",
        );
    });
});
