import { describe, expect, it } from "vitest";
import { isSnakeCase } from "./is-snake-case.js";

describe("isSnakeCase", () => {
    it("accepts the snake-case conversion", () => {
        expect(isSnakeCase("foo_bar")).toBe(true);
        expect(isSnakeCase("v_1_2")).toBe(true);
        expect(isSnakeCase("foo")).toBe(true);
        expect(isSnakeCase("fooBar")).toBe(false);
        expect(isSnakeCase("")).toBe(false);
        expect(isSnakeCase(null)).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isSnakeCase(null as never)).toBe(false);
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
        expect(isSnakeCase(input)).toEqual(expected);
    });
});
