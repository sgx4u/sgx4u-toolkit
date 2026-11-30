import { describe, expect, it } from "vitest";
import { repeatString } from "./repeat-string.js";
describe("repeatString", () => {
    it("repeats and rejects a bad count", () => {
        expect(repeatString({ value: "ab", count: 2 })).toBe("abab");
        expect(repeatString({ value: "ab", count: 0 })).toBe("");
        expect(() => repeatString({ value: "a", count: -1 })).toThrow(
            RangeError,
        );
        expect(() => repeatString({ value: "a", count: 1.5 })).toThrow(
            RangeError,
        );
        expect(
            repeatString({ value: 1 as unknown as string, count: 1 }),
        ).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(repeatString(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { value: "", count: 2 },
            expected: "",
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧", count: 2 },
            expected: "👨\u200d👩\u200d👧👨\u200d👩\u200d👧",
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301", count: 2 },
            expected: "e\u0301e\u0301",
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا", count: 2 },
            expected: "مرحبامرحبا",
            scenario: "Arabic text",
        },
        {
            input: { value: "你好", count: 2 },
            expected: "你好你好",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(repeatString(input)).toEqual(expected);
    });
    it("throws when count is negative", () => {
        expect(() => repeatString({ value: "ab", count: -1 })).toThrow(
            RangeError,
        );
    });
});
