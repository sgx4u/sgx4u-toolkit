import { describe, expect, it } from "vitest";
import { getLongestCommonSubstring } from "./get-longest-common-substring.js";
describe("getLongestCommonSubstring", () => {
    it("finds the first longest shared piece", () => {
        expect(getLongestCommonSubstring({ first: "abcd", second: "bc" })).toBe(
            "bc",
        );
        expect(
            getLongestCommonSubstring({ first: "abcXXXabd", second: "abdabc" }),
        ).toBe("abc");
        expect(getLongestCommonSubstring({ first: "abc", second: "xyz" })).toBe(
            "",
        );
        expect(
            getLongestCommonSubstring({
                first: 1 as unknown as string,
                second: "a",
            }),
        ).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(getLongestCommonSubstring(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { first: "", second: "bc" },
            expected: "",
            scenario: "an empty string",
        },
        {
            input: { first: "👨‍👩‍👧", second: "bc" },
            expected: "",
            scenario: "a family emoji grapheme",
        },
        {
            input: { first: "e\u0301", second: "bc" },
            expected: "",
            scenario: "a combining mark",
        },
        {
            input: { first: "مرحبا", second: "bc" },
            expected: "",
            scenario: "Arabic text",
        },
        {
            input: { first: "你好", second: "bc" },
            expected: "",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(getLongestCommonSubstring(input)).toEqual(expected);
    });
});
