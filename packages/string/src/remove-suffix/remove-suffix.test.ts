import { describe, expect, it } from "vitest";
import { removeSuffix } from "./remove-suffix.js";
describe("removeSuffix", () => {
    it("removes a matching suffix once", () => {
        expect(removeSuffix({ value: "hello", suffix: "x" })).toBe("hello");
        expect(removeSuffix({ value: "hellox", suffix: "x" })).toBe("hello");
        expect(removeSuffix({ value: "helloxx", suffix: "x" })).toBe("hellox");
        expect(removeSuffix({ value: "hello", suffix: "" })).toBe("hello");
        expect(
            removeSuffix({ value: 1 as unknown as string, suffix: "x" }),
        ).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(removeSuffix(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { value: "", suffix: "x" },
            expected: "",
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧", suffix: "x" },
            expected: "👨\u200d👩\u200d👧",
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301", suffix: "x" },
            expected: "e\u0301",
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا", suffix: "x" },
            expected: "مرحبا",
            scenario: "Arabic text",
        },
        {
            input: { value: "你好", suffix: "x" },
            expected: "你好",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(removeSuffix(input)).toEqual(expected);
    });
});

describe("removeSuffix when the suffix is there", () => {
    it("removes it once", () => {
        expect(removeSuffix({ value: "helloxx", suffix: "x" })).toBe("hellox");
    });
});
