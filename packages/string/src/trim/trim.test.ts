import { describe, expect, it } from "vitest";
import { trim } from "./trim.js";

describe("trim", () => {
    it("trims whitespace and custom graphemes", () => {
        expect(trim("  hello  ")).toBe("hello");
        expect(trim({ value: "xxhelloxx", characters: "x" })).toBe("hello");
        expect(trim("\u00A0a\u00A0")).toBe("a");
        expect(trim("")).toBe("");
        expect(trim(null as unknown as string)).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(trim(null as never)).toBeUndefined();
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
        expect(trim(input)).toEqual(expected);
    });
});
