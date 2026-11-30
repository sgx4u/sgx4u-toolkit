import { describe, expect, it } from "vitest";
import { isJSON } from "./is-json.js";
describe("isJSON", () => {
    it("parses without throwing", () => {
        expect(isJSON("null")).toBe(true);
        expect(isJSON('"a"')).toBe(true);
        expect(isJSON("123")).toBe(true);
        expect(isJSON("")).toBe(false);
        expect(isJSON("{")).toBe(false);
        expect(isJSON(null)).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isJSON(null as never)).toBe(false);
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
        expect(isJSON(input)).toEqual(expected);
    });
});
