import { describe, expect, it } from "vitest";
import { removePrefix } from "./remove-prefix.js";
describe("removePrefix", () => {
    it("removes a matching prefix once", () => {
        expect(removePrefix({ value: "hello", prefix: "x" })).toBe("hello");
        expect(removePrefix({ value: "xhello", prefix: "x" })).toBe("hello");
        expect(removePrefix({ value: "xxhello", prefix: "x" })).toBe("xhello");
        expect(removePrefix({ value: "hello", prefix: "" })).toBe("hello");
        expect(
            removePrefix({ value: 1 as unknown as string, prefix: "x" }),
        ).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(removePrefix(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { value: "", prefix: "x" },
            expected: "",
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧", prefix: "x" },
            expected: "👨\u200d👩\u200d👧",
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301", prefix: "x" },
            expected: "e\u0301",
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا", prefix: "x" },
            expected: "مرحبا",
            scenario: "Arabic text",
        },
        {
            input: { value: "你好", prefix: "x" },
            expected: "你好",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(removePrefix(input)).toEqual(expected);
    });
});

describe("removePrefix when the prefix is there", () => {
    it("removes it once", () => {
        expect(removePrefix({ value: "xxhello", prefix: "x" })).toBe("xhello");
    });
});
