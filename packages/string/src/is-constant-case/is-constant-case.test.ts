import { describe, expect, it } from "vitest";
import { isConstantCase } from "./is-constant-case.js";

describe("isConstantCase", () => {
    it("accepts the constant-case conversion", () => {
        expect(isConstantCase("FOO_BAR")).toBe(true);
        expect(isConstantCase("FOO")).toBe(true);
        expect(isConstantCase("foo_bar")).toBe(false);
        expect(isConstantCase("")).toBe(false);
        expect(isConstantCase(null)).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isConstantCase(null as never)).toBe(false);
    });
    it.each([
        {
            input: "",
            expected: false,
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: true,
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: false,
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
        expect(isConstantCase(input)).toEqual(expected);
    });
});
