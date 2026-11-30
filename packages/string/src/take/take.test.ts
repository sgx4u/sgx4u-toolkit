import { describe, expect, it } from "vitest";
import { take } from "./take.js";
describe("take", () => {
    it("uses the count", () => {
        expect(take({ value: "hello", count: 2 })).toBe("he");
        expect(take({ value: "👨‍👩‍👧‍👦ab", count: 1 })).toBe("👨‍👩‍👧‍👦");
        expect(take({ value: "hello", count: 0 })).toBe("");
        expect(
            take({ value: 1 as unknown as string, count: 1 }),
        ).toBeUndefined();
        expect(() => take({ value: "a", count: -1 })).toThrow(RangeError);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(take(null as never)).toBeUndefined();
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
            expected: "مر",
            scenario: "Arabic text",
        },
        {
            input: { value: "你好", count: 2 },
            expected: "你好",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(take(input)).toEqual(expected);
    });
    it("throws when unit is unknown", () => {
        expect(() =>
            take({ value: "hello", count: 2, unit: "nope" as never }),
        ).toThrow(RangeError);
    });
    it("throws when count is negative", () => {
        expect(() => take({ value: "hello", count: -1 })).toThrow(RangeError);
    });
});
