import { describe, expect, it } from "vitest";
import { isPowerOfTwo } from "../index.js";

describe("isPowerOfTwo", () => {
    it("accepts powers of two", () => {
        expect(isPowerOfTwo(1)).toBe(true);
        expect(isPowerOfTwo(8)).toBe(true);
        expect(isPowerOfTwo(2 ** 40)).toBe(true);
    });

    it("rejects other values", () => {
        expect(isPowerOfTwo(0)).toBe(false);
        expect(isPowerOfTwo(0.5)).toBe(false);
        expect(isPowerOfTwo(3)).toBe(false);
        expect(isPowerOfTwo(-2)).toBe(false);
        expect(isPowerOfTwo(Number.POSITIVE_INFINITY)).toBe(false);
        expect(isPowerOfTwo("2")).toBe(false);
    });
});

describe("isPowerOfTwo scenarios", () => {
    it.each([
        { scenario: "one", value: 1, expected: true },
        { scenario: "a large power of two", value: 2 ** 1023, expected: true },
        {
            scenario: "a number between powers of two",
            value: 3,
            expected: false,
        },
        { scenario: "a fraction above one", value: 1.5, expected: false },
        { scenario: "a half", value: 0.5, expected: false },
        { scenario: "zero", value: 0, expected: false },
        { scenario: "a negative power of two", value: -2, expected: false },
        {
            scenario: "Infinity",
            value: Number.POSITIVE_INFINITY,
            expected: false,
        },
        { scenario: "NaN", value: Number.NaN, expected: false },
        { scenario: "a bigint", value: 2n, expected: false },
        { scenario: "a numeric string", value: "2", expected: false },
    ])("handles $scenario", ({ value, expected }) => {
        expect(isPowerOfTwo(value)).toBe(expected);
    });
});
