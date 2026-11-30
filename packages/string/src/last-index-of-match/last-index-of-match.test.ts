import { describe, expect, it } from "vitest";
import { lastIndexOfMatch } from "./last-index-of-match.js";
describe("lastIndexOfMatch", () => {
    it("returns the last index", () => {
        expect(lastIndexOfMatch({ value: "ababa", search: "ba" })).toBe(3);
        expect(lastIndexOfMatch({ value: "ababa", search: "z" })).toBe(-1);
        expect(lastIndexOfMatch({ value: "hello", search: "" })).toBe(5);
        expect(
            lastIndexOfMatch({ value: "hello", search: "l", fromIndex: -1 }),
        ).toBe(-1);
        expect(
            lastIndexOfMatch({ value: "hello", search: "h", fromIndex: -1 }),
        ).toBe(0);
        expect(
            lastIndexOfMatch({ value: 1 as unknown as string, search: "a" }),
        ).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(lastIndexOfMatch(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { value: "", search: "ba" },
            expected: -1,
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧", search: "ba" },
            expected: -1,
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301", search: "ba" },
            expected: -1,
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا", search: "ba" },
            expected: -1,
            scenario: "Arabic text",
        },
        {
            input: { value: "你好", search: "ba" },
            expected: -1,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(lastIndexOfMatch(input)).toEqual(expected);
    });
});
