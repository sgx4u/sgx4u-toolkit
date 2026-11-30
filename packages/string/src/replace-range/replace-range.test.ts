import { describe, expect, it } from "vitest";
import { replaceRange } from "./replace-range.js";
describe("replaceRange", () => {
    it("replaces a range", () => {
        expect(
            replaceRange({ value: "abcd", start: 1, end: 3, replacement: "X" }),
        ).toBe("aXd");
        expect(() =>
            replaceRange({ value: "abcd", start: 3, end: 1, replacement: "X" }),
        ).toThrow(RangeError);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(replaceRange(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { value: "", start: 1, end: 3, replacement: "X" },
            expected: "X",
            scenario: "an empty string",
        },
        {
            input: {
                value: "👨‍👩‍👧",
                start: 1,
                end: 3,
                replacement: "X",
            },
            expected: "👨\u200d👩\u200d👧X",
            scenario: "a family emoji grapheme",
        },
        {
            input: {
                value: "e\u0301",
                start: 1,
                end: 3,
                replacement: "X",
            },
            expected: "e\u0301X",
            scenario: "a combining mark",
        },
        {
            input: {
                value: "مرحبا",
                start: 1,
                end: 3,
                replacement: "X",
            },
            expected: "مXبا",
            scenario: "Arabic text",
        },
        {
            input: {
                value: "你好",
                start: 1,
                end: 3,
                replacement: "X",
            },
            expected: "你X",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(replaceRange(input)).toEqual(expected);
    });
    it("throws when unit is unknown", () => {
        expect(() =>
            replaceRange({
                value: "abcd",
                start: 1,
                end: 3,
                replacement: "X",
                unit: "nope" as never,
            }),
        ).toThrow(RangeError);
    });
});
