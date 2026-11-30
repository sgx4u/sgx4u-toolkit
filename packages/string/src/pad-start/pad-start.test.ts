import { describe, expect, it } from "vitest";
import { padStart } from "./pad-start.js";
describe("padStart", () => {
    it("pads one side", () => {
        expect(padStart({ value: "a", maximumLength: 3 })).toBe("  a");
        expect(padStart({ value: "abcd", maximumLength: 2 })).toBe("abcd");
        expect(
            padStart({ value: 1 as unknown as string, maximumLength: 1 }),
        ).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(padStart(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { value: "", maximumLength: 3 },
            expected: "   ",
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧", maximumLength: 3 },
            expected: "  👨\u200d👩\u200d👧",
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301", maximumLength: 3 },
            expected: "  e\u0301",
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا", maximumLength: 3 },
            expected: "مرحبا",
            scenario: "Arabic text",
        },
        {
            input: { value: "你好", maximumLength: 3 },
            expected: " 你好",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(padStart(input)).toEqual(expected);
    });
    it("throws when maximumLength is negative", () => {
        expect(() => padStart({ value: "a", maximumLength: -1 })).toThrow(
            RangeError,
        );
    });
});

describe("padStart pad string validation", () => {
    it("throws a RangeError for an empty pad string", () => {
        expect(() =>
            padStart({ value: "a", maximumLength: 3, padString: "" }),
        ).toThrow(RangeError);
    });
});
