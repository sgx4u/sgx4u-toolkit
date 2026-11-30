import { describe, expect, it } from "vitest";
import { takeLast } from "./take-last.js";
describe("takeLast", () => {
    it("uses the count", () => {
        expect(takeLast({ value: "hello", count: 2 })).toBe("lo");
        expect(takeLast({ value: "hello", count: 0 })).toBe("");
        expect(
            takeLast({ value: 1 as unknown as string, count: 1 }),
        ).toBeUndefined();
        expect(() => takeLast({ value: "a", count: -1 })).toThrow(RangeError);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(takeLast(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { value: "", count: 2 },
            expected: "",
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧", count: 2 },
            expected: "👨\u200d👩\u200d👧",
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301", count: 2 },
            expected: "e\u0301",
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا", count: 2 },
            expected: "با",
            scenario: "Arabic text",
        },
        {
            input: { value: "你好", count: 2 },
            expected: "你好",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(takeLast(input)).toEqual(expected);
    });
    it("throws when unit is unknown", () => {
        expect(() =>
            takeLast({ value: "hello", count: 2, unit: "nope" as never }),
        ).toThrow(RangeError);
    });
    it("throws when count is negative", () => {
        expect(() => takeLast({ value: "hello", count: -1 })).toThrow(
            RangeError,
        );
    });
});
