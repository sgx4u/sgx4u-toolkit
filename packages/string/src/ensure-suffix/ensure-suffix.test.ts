import { describe, expect, it } from "vitest";
import { ensureSuffix } from "./ensure-suffix.js";
describe("ensureSuffix", () => {
    it("adds a suffix only when it is missing", () => {
        expect(ensureSuffix({ value: "hello", suffix: "x" })).toBe("hellox");
        expect(ensureSuffix({ value: "hellox", suffix: "x" })).toBe("hellox");
        expect(ensureSuffix({ value: "hello", suffix: "" })).toBe("hello");
        expect(
            ensureSuffix({ value: 1 as unknown as string, suffix: "x" }),
        ).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(ensureSuffix(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { value: "", suffix: "x" },
            expected: "x",
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧", suffix: "x" },
            expected: "👨\u200d👩\u200d👧x",
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301", suffix: "x" },
            expected: "e\u0301x",
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا", suffix: "x" },
            expected: "مرحباx",
            scenario: "Arabic text",
        },
        {
            input: { value: "你好", suffix: "x" },
            expected: "你好x",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(ensureSuffix(input)).toEqual(expected);
    });
});

describe("ensureSuffix when the suffix is already there", () => {
    it("returns the value unchanged", () => {
        expect(ensureSuffix({ value: "hellox", suffix: "x" })).toBe("hellox");
    });
});
