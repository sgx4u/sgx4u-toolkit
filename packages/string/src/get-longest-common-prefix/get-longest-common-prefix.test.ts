import { describe, expect, it } from "vitest";
import { getLongestCommonPrefix } from "./get-longest-common-prefix.js";
describe("getLongestCommonPrefix", () => {
    it("finds the shared prefix", () => {
        expect(getLongestCommonPrefix(["flower", "flow"])).toBe("flow");
        expect(getLongestCommonPrefix(["👍a", "👍b"])).toBe("👍");
        expect(getLongestCommonPrefix(["a", "b"])).toBe("");
        expect(getLongestCommonPrefix([])).toBeUndefined();
        expect(
            getLongestCommonPrefix(["a", 1 as unknown as string]),
        ).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(getLongestCommonPrefix(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: ["", "flow"],
            expected: "",
            scenario: "an empty string",
        },
        {
            input: ["👨‍👩‍👧", "flow"],
            expected: "",
            scenario: "a family emoji grapheme",
        },
        {
            input: ["e\u0301", "flow"],
            expected: "",
            scenario: "a combining mark",
        },
        {
            input: ["مرحبا", "flow"],
            expected: "",
            scenario: "Arabic text",
        },
        {
            input: ["你好", "flow"],
            expected: "",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(getLongestCommonPrefix(input)).toEqual(expected);
    });
});
