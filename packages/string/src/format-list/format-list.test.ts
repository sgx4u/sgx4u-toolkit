import { describe, expect, it } from "vitest";
import { formatList } from "./format-list.js";
describe("formatList", () => {
    it("formats and rejects a bad list", () => {
        expect(formatList({ values: [] })).toBe("");
        expect(formatList({ values: ["a", "b"], locale: "en" })).toContain("a");
        expect(() => formatList({ values: [1 as unknown as string] })).toThrow(
            TypeError,
        );
        expect(
            formatList(null as unknown as { values: string[] }),
        ).toBeUndefined();
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(formatList(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { values: ["", "b"] },
            expected: " and b",
            scenario: "an empty string",
        },
        {
            input: { values: ["👨‍👩‍👧", "b"] },
            expected: "👨\u200d👩\u200d👧 and b",
            scenario: "a family emoji grapheme",
        },
        {
            input: { values: ["e\u0301", "b"] },
            expected: "e\u0301 and b",
            scenario: "a combining mark",
        },
        {
            input: { values: ["مرحبا", "b"] },
            expected: "مرحبا and b",
            scenario: "Arabic text",
        },
        {
            input: { values: ["你好", "b"] },
            expected: "你好 and b",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(formatList(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() => formatList({ values: ["a", "b"], locale: "" })).toThrow(
            RangeError,
        );
        expect(() =>
            formatList({ values: ["a", "b"], locale: 1 as never }),
        ).toThrow(TypeError);
    });
});

describe("formatList with values that are not an array", () => {
    it("throws a TypeError", () => {
        expect(() => formatList({ values: "a" as never })).toThrow(TypeError);
    });
});
