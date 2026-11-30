import { describe, expect, it } from "vitest";
import { removeDiacritics } from "./remove-diacritics.js";

describe("removeDiacritics", () => {
    it("removes combining marks and maps a few Latin letters", () => {
        expect(removeDiacritics("Café")).toBe("Cafe");
        expect(removeDiacritics("Å")).toBe("A");
        expect(removeDiacritics("ß")).toBe("ss");
        expect(removeDiacritics("")).toBe("");
    });

    it("keeps CJK letters", () => {
        expect(removeDiacritics("你好")).toBe("你好");
    });

    it("does not change the input", () => {
        const value = "Café";
        removeDiacritics(value);
        expect(value).toBe("Café");
    });

    it("returns undefined for a non-string", () => {
        expect(removeDiacritics(1 as never)).toBeUndefined();
        expect(removeDiacritics(null as never)).toBeUndefined();
        expect(removeDiacritics(undefined as never)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(removeDiacritics(null as never)).toBeUndefined();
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
            expected: "e",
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
        expect(removeDiacritics(input)).toEqual(expected);
    });
});
