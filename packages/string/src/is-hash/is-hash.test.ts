import { describe, expect, it } from "vitest";
import { isHash } from "./is-hash.js";
describe("isHash", () => {
    it("checks length", () => {
        expect(isHash({ value: "a".repeat(32), algorithm: "md5" })).toBe(true);
        expect(isHash({ value: "zz", algorithm: "md5" })).toBe(false);
        expect(() => isHash({ value: "a", algorithm: "nope" })).toThrow(
            RangeError,
        );
        expect(isHash("abc")).toBe(false);
    });
});

describe("unicode and invalid input", () => {
    it("returns the invalid-input result for null", () => {
        expect(isHash(null as never)).toBe(false);
    });
    it.each([
        {
            input: { value: "".repeat(16), algorithm: "md5" },
            expected: false,
            scenario: "an empty string",
        },
        {
            input: { value: "👨‍👩‍👧".repeat(16), algorithm: "md5" },
            expected: false,
            scenario: "a family emoji grapheme",
        },
        {
            input: { value: "e\u0301".repeat(16), algorithm: "md5" },
            expected: false,
            scenario: "a combining mark",
        },
        {
            input: { value: "مرحبا".repeat(16), algorithm: "md5" },
            expected: false,
            scenario: "Arabic text",
        },
        {
            input: { value: "你好".repeat(16), algorithm: "md5" },
            expected: false,
            scenario: "CJK text",
        },
    ])("returns the exact result for $scenario", ({ input, expected }) => {
        expect(isHash(input)).toEqual(expected);
    });
});

describe("isHash algorithm option", () => {
    it("throws a RangeError when the algorithm is missing", () => {
        expect(() => isHash({ value: "abc" } as never)).toThrow(RangeError);
    });

    it("throws a TypeError when the algorithm is not a string", () => {
        expect(() => isHash({ value: "abc", algorithm: 5 } as never)).toThrow(
            TypeError,
        );
    });
});
