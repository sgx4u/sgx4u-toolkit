import { describe, expect, it } from "vitest";
import { startsWith } from "./starts-with.js";
describe("startsWith", () => {
    it("checks the prefix", () => {
        expect(startsWith({ value: "hello", search: "he" })).toBe(true);
        expect(
            startsWith({ value: "hello", search: "HE", ignoreCase: true }),
        ).toBe(true);
        expect(startsWith({ value: "hello", search: "x" })).toBe(false);
        expect(startsWith({ value: "hello", search: "e", position: 1 })).toBe(
            true,
        );
        expect(startsWith({ value: "hello", search: "h", position: -1 })).toBe(
            true,
        );
        expect(startsWith({ value: "👨‍👩‍👧‍👦", search: "👨" })).toBe(false);
        expect(startsWith({ value: "hello", search: "" })).toBe(true);
        expect(startsWith({ value: 1 as unknown as string, search: "a" })).toBe(
            false,
        );
        expect(() =>
            startsWith({ value: "a", search: 1 as unknown as string }),
        ).toThrow(TypeError);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(startsWith(null as never)).toBe(false);
    });
    it.each([
        {
            input: { value: "", search: "he" },
            expected: false,
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧", search: "he" },
            expected: false,
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301", search: "he" },
            expected: false,
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا", search: "he" },
            expected: false,
            scenario: "Arabic text",
        },
        {
            input: { value: "你好", search: "he" },
            expected: false,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(startsWith(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() =>
            startsWith({ value: "hello", search: "he", locale: "" }),
        ).toThrow(RangeError);
        expect(() =>
            startsWith({ value: "hello", search: "he", locale: 1 as never }),
        ).toThrow(TypeError);
    });
    it("throws when unit is unknown", () => {
        expect(() =>
            startsWith({ value: "hello", search: "he", unit: "nope" as never }),
        ).toThrow(RangeError);
    });
});

describe("startsWith position clamping", () => {
    it("treats a position past the end as the end", () => {
        expect(startsWith({ value: "abc", search: "", position: 100 })).toBe(
            true,
        );
        expect(startsWith({ value: "abc", search: "c", position: 100 })).toBe(
            false,
        );
    });
});
