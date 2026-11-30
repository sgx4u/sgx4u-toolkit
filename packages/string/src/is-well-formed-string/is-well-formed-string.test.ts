import { describe, expect, it } from "vitest";
import { isWellFormedString } from "./is-well-formed-string.js";

describe("isWellFormedString", () => {
    it("rejects a lone surrogate", () => {
        expect(isWellFormedString("")).toBe(true);
        expect(isWellFormedString("ok")).toBe(true);
        expect(isWellFormedString("\uD800")).toBe(false);
        expect(isWellFormedString(null)).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isWellFormedString(null as never)).toBe(false);
    });
    it.each([
        {
            input: "",
            expected: true,
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: true,
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: true,
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: true,
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: true,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(isWellFormedString(input)).toEqual(expected);
    });
});
