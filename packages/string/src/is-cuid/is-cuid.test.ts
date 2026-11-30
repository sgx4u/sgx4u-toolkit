import { describe, expect, it } from "vitest";
import { isCUID } from "./is-cuid.js";
describe("isCUID", () => {
    it("checks the v1 shape", () => {
        expect(isCUID("cabcdefghijklmnopqrstuvwx")).toBe(true);
        expect(isCUID("abcdefghijklmnopqrstuvwx")).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isCUID(null as never)).toBe(false);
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
        expect(isCUID(input)).toEqual(expected);
    });
});
