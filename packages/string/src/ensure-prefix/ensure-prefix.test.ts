import { describe, expect, it } from "vitest";
import { ensurePrefix } from "./ensure-prefix.js";
describe("ensurePrefix", () => {
    it("adds a prefix only when it is missing", () => {
        expect(ensurePrefix({ value: "hello", prefix: "x" })).toBe("xhello");
        expect(ensurePrefix({ value: "xhello", prefix: "x" })).toBe("xhello");
        expect(ensurePrefix({ value: "hello", prefix: "" })).toBe("hello");
        expect(
            ensurePrefix({ value: 1 as unknown as string, prefix: "x" }),
        ).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(ensurePrefix(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { value: "", prefix: "x" },
            expected: "x",
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧", prefix: "x" },
            expected: "x👨\u200d👩\u200d👧",
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301", prefix: "x" },
            expected: "xe\u0301",
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا", prefix: "x" },
            expected: "xمرحبا",
            scenario: "Arabic text",
        },
        {
            input: { value: "你好", prefix: "x" },
            expected: "x你好",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(ensurePrefix(input)).toEqual(expected);
    });
});

describe("ensurePrefix when the prefix is already there", () => {
    it("returns the value unchanged", () => {
        expect(ensurePrefix({ value: "xhello", prefix: "x" })).toBe("xhello");
    });
});
