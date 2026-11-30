import { describe, expect, it } from "vitest";
import { isPascalCase } from "./is-pascal-case.js";

describe("isPascalCase", () => {
    it("accepts pascal case and rejects a lower first letter", () => {
        expect(isPascalCase("FooBar")).toBe(true);
        expect(isPascalCase("XmlHttpRequest")).toBe(true);
        expect(isPascalCase("fooBar")).toBe(false);
        expect(isPascalCase("XMLHttpRequest")).toBe(false);
        expect(isPascalCase("Foo-Bar")).toBe(false);
        expect(isPascalCase("")).toBe(false);
        expect(isPascalCase(null)).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isPascalCase(null as never)).toBe(false);
    });
    it.each([
        {
            input: "",
            expected: false,
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: false,
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: false,
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: false,
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: false,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(isPascalCase(input)).toEqual(expected);
    });
});
