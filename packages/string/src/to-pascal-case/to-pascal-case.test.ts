import { describe, expect, it } from "vitest";
import { toPascalCase } from "./to-pascal-case.js";

describe("toPascalCase", () => {
    it("converts words to pascal case", () => {
        expect(toPascalCase("foo bar")).toBe("FooBar");
        expect(toPascalCase("XMLHttpRequest")).toBe("XmlHttpRequest");
        expect(toPascalCase("__typename")).toBe("Typename");
        expect(toPascalCase("")).toBe("");
        expect(toPascalCase(null as never)).toBeUndefined();
    });

    it("keeps a leading acronym when asked", () => {
        expect(
            toPascalCase({
                value: "XMLHttpRequest",
                keepConsecutiveUppercase: true,
            }),
        ).toBe("XMLHttpRequest");
        expect(toPascalCase({ value: "i", locale: "tr-TR" })).toBe("İ");
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(toPascalCase(null as never)).toBeUndefined();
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
        expect(toPascalCase(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() => toPascalCase({ value: "a", locale: "" })).toThrow(
            RangeError,
        );
        expect(() => toPascalCase({ value: "a", locale: 1 as never })).toThrow(
            TypeError,
        );
    });
});

describe("toPascalCase consecutive uppercase", () => {
    it.each([
        {
            keepConsecutiveUppercase: false,
            expected: "XmlHttpRequest",
            scenario: "lowercasing the acronym by default",
        },
        {
            keepConsecutiveUppercase: true,
            expected: "XMLHttpRequest",
            scenario: "keeping the acronym when asked",
        },
    ])(
        "converts XMLHttpRequest $scenario",
        ({ keepConsecutiveUppercase, expected }) => {
            expect(
                toPascalCase({
                    value: "XMLHttpRequest",
                    keepConsecutiveUppercase,
                }),
            ).toBe(expected);
        },
    );
});
