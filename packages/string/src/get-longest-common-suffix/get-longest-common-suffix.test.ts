import { describe, expect, it } from "vitest";
import { getLongestCommonSuffix } from "./get-longest-common-suffix.js";
describe("getLongestCommonSuffix", () => {
    it("finds the shared suffix", () => {
        expect(getLongestCommonSuffix(["testing", "running"])).toBe("ing");
        expect(getLongestCommonSuffix(["a", "b"])).toBe("");
        expect(getLongestCommonSuffix([])).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(getLongestCommonSuffix(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: ["", "running"],
            expected: "",
            scenario: "an empty string",
        },
        {
            input: ["👨‍👩‍👧", "running"],
            expected: "",
            scenario: "a family emoji grapheme",
        },
        {
            input: ["e\u0301", "running"],
            expected: "",
            scenario: "a combining mark",
        },
        {
            input: ["مرحبا", "running"],
            expected: "",
            scenario: "Arabic text",
        },
        {
            input: ["你好", "running"],
            expected: "",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(getLongestCommonSuffix(input)).toEqual(expected);
    });
});

describe("getLongestCommonSuffix with invalid values", () => {
    it.each([
        { values: [], scenario: "an empty list" },
        { values: ["abc", 5], scenario: "a non-string entry" },
    ])("returns undefined for $scenario", ({ values }) => {
        expect(getLongestCommonSuffix(values as never)).toBeUndefined();
    });
});
