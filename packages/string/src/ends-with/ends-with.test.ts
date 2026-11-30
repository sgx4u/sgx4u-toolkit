import { describe, expect, it } from "vitest";
import { endsWith } from "./ends-with.js";
describe("endsWith", () => {
    it("checks the suffix", () => {
        expect(endsWith({ value: "hello", search: "lo" })).toBe(true);
        expect(
            endsWith({ value: "hello", search: "LO", ignoreCase: true }),
        ).toBe(true);
        expect(endsWith({ value: "hello", search: "x" })).toBe(false);
        expect(endsWith({ value: "hello", search: "h", position: -1 })).toBe(
            false,
        );
        expect(endsWith({ value: "hello", search: "", position: -1 })).toBe(
            true,
        );
        expect(endsWith({ value: "hello", search: "hell", position: 4 })).toBe(
            true,
        );
        expect(endsWith({ value: "👨‍👩‍👧‍👦", search: "👦" })).toBe(false);
        expect(endsWith({ value: 1 as unknown as string, search: "a" })).toBe(
            false,
        );
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(endsWith(null as never)).toBe(false);
    });
    it.each([
        {
            input: { value: "", search: "lo" },
            expected: false,
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧", search: "lo" },
            expected: false,
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301", search: "lo" },
            expected: false,
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا", search: "lo" },
            expected: false,
            scenario: "Arabic text",
        },
        {
            input: { value: "你好", search: "lo" },
            expected: false,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(endsWith(input)).toEqual(expected);
    });
    it("throws when locale is empty or not text", () => {
        expect(() =>
            endsWith({ value: "hello", search: "lo", locale: "" }),
        ).toThrow(RangeError);
        expect(() =>
            endsWith({ value: "hello", search: "lo", locale: 1 as never }),
        ).toThrow(TypeError);
    });
    it("throws when unit is unknown", () => {
        expect(() =>
            endsWith({ value: "hello", search: "lo", unit: "nope" as never }),
        ).toThrow(RangeError);
    });
});

describe("endsWith position clamping", () => {
    it.each([
        { position: 100, expected: true, scenario: "position past the end" },
        { position: -5, expected: false, scenario: "negative position" },
    ])("handles a $scenario", ({ position, expected }) => {
        expect(endsWith({ value: "abc", search: "c", position })).toBe(
            expected,
        );
    });
});

describe("endsWith position range", () => {
    it("throws a RangeError for a position beyond the safe integer range", () => {
        expect(() =>
            endsWith({ value: "abc", search: "c", position: 2 ** 60 }),
        ).toThrow(RangeError);
    });
});
