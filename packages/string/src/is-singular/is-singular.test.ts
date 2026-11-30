import { describe, expect, it } from "vitest";
import { isSingular } from "./is-singular.js";
describe("isSingular", () => {
    it("detects singulars", () => {
        expect(isSingular("cat")).toBe(true);
        expect(isSingular("cats")).toBe(false);
        expect(isSingular("sheep")).toBe(true);
        expect(isSingular(null as unknown as string)).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isSingular(null as never)).toBe(false);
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
        expect(isSingular(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() => isSingular({ value: "a", locale: "" })).toThrow(
            RangeError,
        );
        expect(() => isSingular({ value: "a", locale: 1 as never })).toThrow(
            TypeError,
        );
    });
});
