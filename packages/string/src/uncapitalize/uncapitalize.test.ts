import { describe, expect, it } from "vitest";
import { uncapitalize } from "./uncapitalize.js";

describe("uncapitalize", () => {
    it("lowercases only the first grapheme", () => {
        expect(uncapitalize("Hello")).toBe("hello");
        expect(uncapitalize("ABC")).toBe("aBC");
        expect(uncapitalize({ value: "I", locale: "tr-TR" })).toBe("ı");
        expect(uncapitalize("")).toBe("");
        expect(uncapitalize(1 as unknown as string)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(uncapitalize(null as never)).toBeUndefined();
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
        expect(uncapitalize(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() => uncapitalize({ value: "a", locale: "" })).toThrow(
            RangeError,
        );
        expect(() => uncapitalize({ value: "a", locale: 1 as never })).toThrow(
            TypeError,
        );
    });
});
