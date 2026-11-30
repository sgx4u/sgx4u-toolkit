import { describe, expect, it } from "vitest";
import { isBlank } from "./is-blank.js";

const rejectedValues: readonly unknown[] = [
    null,
    undefined,
    0,
    1,
    false,
    true,
    {},
    [],
    new String("value"),
];

describe("isBlank", () => {
    it("accepts empty and unicode whitespace", () => {
        expect(isBlank("")).toBe(true);
        expect(isBlank(" \n\t")).toBe(true);
        expect(isBlank("\u00A0")).toBe(true);
        expect(isBlank("\u2003")).toBe(true);
        expect(isBlank("\uFEFF")).toBe(false);
        expect(isBlank("a")).toBe(false);
        expect(isBlank(" a ")).toBe(false);
    });
    it("returns false for non-strings", () => {
        for (const rejectedValue of rejectedValues) {
            expect(isBlank(rejectedValue)).toBe(false);
        }
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isBlank(null as never)).toBe(false);
    });
    it.each([
        {
            input: "",
            expected: true,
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
        expect(isBlank(input)).toEqual(expected);
    });
});
