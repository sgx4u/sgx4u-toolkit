import { describe, expect, it } from "vitest";
import { countOccurrences } from "./count-occurrences.js";
describe("countOccurrences", () => {
    it("counts with and without overlap", () => {
        expect(countOccurrences({ value: "aaa", search: "aa" })).toBe(1);
        expect(
            countOccurrences({ value: "aaa", search: "aa", overlap: true }),
        ).toBe(2);
        expect(countOccurrences({ value: "aaa", search: "" })).toBe(0);
        expect(
            countOccurrences({ value: 1 as unknown as string, search: "a" }),
        ).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(countOccurrences(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { value: "", search: "aa", overlap: true },
            expected: 0,
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧", search: "aa", overlap: true },
            expected: 0,
            scenario: "a family emoji grapheme",
        },
        {
            input: {
                value: "e\u0301",
                search: "aa",
                overlap: true,
            },
            expected: 0,
            scenario: "a combining mark",
        },
        {
            input: {
                value: "مرحبا",
                search: "aa",
                overlap: true,
            },
            expected: 0,
            scenario: "Arabic text",
        },
        {
            input: { value: "你好", search: "aa", overlap: true },
            expected: 0,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(countOccurrences(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() =>
            countOccurrences({
                value: "aaa",
                search: "aa",
                overlap: true,
                locale: "",
            }),
        ).toThrow(RangeError);
        expect(() =>
            countOccurrences({
                value: "aaa",
                search: "aa",
                overlap: true,
                locale: 1 as never,
            }),
        ).toThrow(TypeError);
    });
});
