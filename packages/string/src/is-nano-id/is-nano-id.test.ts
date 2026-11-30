import { describe, expect, it } from "vitest";
import { isNanoID } from "./is-nano-id.js";
describe("isNanoID", () => {
    it("checks the default length", () => {
        expect(isNanoID("A".repeat(21))).toBe(true);
        expect(isNanoID("short")).toBe(false);
        expect(() => isNanoID({ value: "a", length: 0 })).toThrow(RangeError);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isNanoID(null as never)).toBe(false);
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
        expect(isNanoID(input)).toEqual(expected);
    });
});
