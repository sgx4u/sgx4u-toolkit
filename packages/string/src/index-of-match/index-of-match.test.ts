import { describe, expect, it } from "vitest";
import { indexOfMatch } from "./index-of-match.js";
describe("indexOfMatch", () => {
    it("returns the unit index or -1", () => {
        expect(indexOfMatch({ value: "hello", search: "ll" })).toBe(2);
        expect(indexOfMatch({ value: "hello", search: "x" })).toBe(-1);
        expect(
            indexOfMatch({ value: "hello", search: "LL", ignoreCase: true }),
        ).toBe(2);
        expect(indexOfMatch({ value: "hello", search: "" })).toBe(0);
        expect(indexOfMatch({ value: "hello", search: "", fromIndex: 9 })).toBe(
            5,
        );
        expect(indexOfMatch({ value: "a👨‍👩‍👧‍👦b", search: "👨‍👩‍👧‍👦" })).toBe(1);
        expect(
            indexOfMatch({ value: 1 as unknown as string, search: "a" }),
        ).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(indexOfMatch(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { value: "", search: "ll" },
            expected: -1,
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧", search: "ll" },
            expected: -1,
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301", search: "ll" },
            expected: -1,
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا", search: "ll" },
            expected: -1,
            scenario: "Arabic text",
        },
        {
            input: { value: "你好", search: "ll" },
            expected: -1,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(indexOfMatch(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() =>
            indexOfMatch({ value: "hello", search: "ll", locale: "" }),
        ).toThrow(RangeError);
        expect(() =>
            indexOfMatch({ value: "hello", search: "ll", locale: 1 as never }),
        ).toThrow(TypeError);
    });
    it("throws when unit is unknown", () => {
        expect(() =>
            indexOfMatch({
                value: "hello",
                search: "ll",
                unit: "nope" as never,
            }),
        ).toThrow(RangeError);
    });
});

describe("indexOfMatch with a start inside the text", () => {
    it("searches from the given index", () => {
        expect(
            indexOfMatch({ value: "abcabc", search: "c", fromIndex: 3 }),
        ).toBe(5);
    });
});
