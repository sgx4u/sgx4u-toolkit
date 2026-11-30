import { describe, expect, it } from "vitest";
import { isMimeType } from "./is-mime-type.js";
describe("isMimeType", () => {
    it("requires type/subtype", () => {
        expect(isMimeType("text/plain")).toBe(true);
        expect(isMimeType("text")).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isMimeType(null as never)).toBe(false);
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
        expect(isMimeType(input)).toEqual(expected);
    });
});
