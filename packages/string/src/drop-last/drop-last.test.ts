import { describe, expect, it } from "vitest";
import { dropLast } from "./drop-last.js";
describe("dropLast", () => {
    it("uses the count", () => {
        expect(dropLast({ value: "hello", count: 2 })).toBe("hel");
        expect(dropLast({ value: "hello", count: 0 })).toBe("hello");
        expect(
            dropLast({ value: 1 as unknown as string, count: 1 }),
        ).toBeUndefined();
        expect(() => dropLast({ value: "a", count: -1 })).toThrow(RangeError);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(dropLast(null as never)).toBeUndefined();
    });
    it.each([
        {
            input: { value: "", count: 2 },
            expected: "",
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧", count: 2 },
            expected: "",
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301", count: 2 },
            expected: "",
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا", count: 2 },
            expected: "مرح",
            scenario: "Arabic text",
        },
        {
            input: { value: "你好", count: 2 },
            expected: "",
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(dropLast(input)).toEqual(expected);
    });
    it("throws when unit is unknown", () => {
        expect(() =>
            dropLast({ value: "hello", count: 2, unit: "nope" as never }),
        ).toThrow(RangeError);
    });
    it("throws when count is negative", () => {
        expect(() => dropLast({ value: "hello", count: -1 })).toThrow(
            RangeError,
        );
    });
});
