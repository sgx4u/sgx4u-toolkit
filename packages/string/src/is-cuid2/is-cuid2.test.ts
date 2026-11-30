import { describe, expect, it } from "vitest";
import { isCUID2 } from "./is-cuid2.js";
describe("isCUID2", () => {
    it("requires a leading letter", () => {
        expect(isCUID2("a".repeat(24))).toBe(true);
        expect(isCUID2("1".repeat(24))).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isCUID2(null as never)).toBe(false);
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
        expect(isCUID2(input)).toEqual(expected);
    });
});
