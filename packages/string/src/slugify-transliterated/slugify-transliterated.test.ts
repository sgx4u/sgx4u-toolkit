import { describe, expect, it } from "vitest";
import { slugifyTransliterated } from "./slugify-transliterated.js";

describe("slugifyTransliterated", () => {
    it("transliterates and then slugifies", () => {
        expect(slugifyTransliterated("Привет мир")).toBe("privet-mir");
        expect(slugifyTransliterated({ value: "Über", locale: "de" })).toBe(
            "ueber",
        );
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(slugifyTransliterated(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: "",
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: "",
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: "e",
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: "mrhba",
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: "你好",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(slugifyTransliterated(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() => slugifyTransliterated({ value: "a", locale: "" })).toThrow(
            RangeError,
        );
        expect(() =>
            slugifyTransliterated({ value: "a", locale: 1 as never }),
        ).toThrow(TypeError);
    });
});

describe("slugifyTransliterated locale", () => {
    it.each([
        { locale: "en", scenario: "a locale string" },
        { locale: ["en", "tr"], scenario: "a list of locales" },
    ])("lowercases with $scenario", ({ locale }) => {
        expect(slugifyTransliterated({ value: "Hello World", locale })).toBe(
            "hello-world",
        );
    });
});
