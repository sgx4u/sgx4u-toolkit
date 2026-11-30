import { describe, expect, it } from "vitest";
import { getReadingTime } from "./get-reading-time.js";
describe("getReadingTime", () => {
    it("divides words by the rate", () => {
        expect(getReadingTime("one two")).toEqual({ words: 2, minutes: 0.01 });
        expect(() => getReadingTime({ value: "a", wordsPerMinute: 0 })).toThrow(
            RangeError,
        );
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(getReadingTime(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: "",
            expected: { words: 0, minutes: 0 },
            scenario: "an empty string",
        },
        {
            input: "👨‍👩‍👧",
            expected: { words: 1, minutes: 0.005 },
            scenario: "a family emoji grapheme",
        },
        {
            input: "e\u0301",
            expected: { words: 1, minutes: 0.005 },
            scenario: "a combining mark",
        },
        {
            input: "مرحبا",
            expected: { words: 1, minutes: 0.005 },
            scenario: "Arabic text",
        },
        {
            input: "你好",
            expected: { words: 1, minutes: 0.005 },
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(getReadingTime(input)).toEqual(expected);
    });
});
