import { describe, expect, it } from "vitest";
import { isCamelCase } from "./is-camel-case.js";

describe("isCamelCase", () => {
    it("accepts camel case and rejects separators", () => {
        expect(isCamelCase("fooBar")).toBe(true);
        expect(isCamelCase("xmlHttpRequest")).toBe(true);
        expect(isCamelCase("userId")).toBe(true);
        expect(isCamelCase("FooBar")).toBe(false);
        expect(isCamelCase("userID")).toBe(false);
        expect(isCamelCase("foo_bar")).toBe(false);
        expect(isCamelCase("123")).toBe(false);
        expect(isCamelCase("")).toBe(false);
        expect(isCamelCase(null)).toBe(false);
        expect(isCamelCase(new String("fooBar"))).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isCamelCase(null as never)).toBe(false);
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
            expected: true,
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
        expect(isCamelCase(input)).toEqual(expected);
    });
});
