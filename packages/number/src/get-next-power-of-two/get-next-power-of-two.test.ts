import { describe, expect, it } from "vitest";
import { getNextPowerOfTwo } from "../index.js";

describe("getNextPowerOfTwo", () => {
    it("covers the documented behavior", () => {
        expect(getNextPowerOfTwo(5)).toBe(8);
        expect(getNextPowerOfTwo(8)).toBe(8);
        expect(getNextPowerOfTwo(0.1)).toBe(0.125);
        expect(getNextPowerOfTwo(1)).toBe(1);
        expect(getNextPowerOfTwo(0)).toBeUndefined();
        expect(getNextPowerOfTwo(-2)).toBeUndefined();
        expect(getNextPowerOfTwo(Number.NaN)).toBeUndefined();
    });
});

describe("getNextPowerOfTwo near the edges", () => {
    it.each([
        {
            scenario:
                "a value just above a power of two that log2 cannot tell apart",
            value: 2 ** 30 * (1 + 2 ** -52),
            expected: 2 ** 31,
        },
        {
            scenario: "a subnormal value",
            value: 1.112536929253601e-308,
            expected: 2.2250738585072014e-308,
        },
        { scenario: "the smallest subnormal", value: 5e-324, expected: 5e-324 },
        {
            scenario: "a value just above the largest power of two",
            value: 2 ** 1023 * (1 + 2 ** -52),
            expected: undefined,
        },
        {
            scenario: "the largest power of two",
            value: 2 ** 1023,
            expected: 2 ** 1023,
        },
        {
            scenario: "the largest double",
            value: Number.MAX_VALUE,
            expected: undefined,
        },
        { scenario: "NaN", value: Number.NaN, expected: undefined },
        {
            scenario: "Infinity",
            value: Number.POSITIVE_INFINITY,
            expected: undefined,
        },
    ])("handles $scenario", ({ value, expected }) => {
        expect(getNextPowerOfTwo(value)).toBe(expected);
    });
});

describe("getNextPowerOfTwo at the extreme", () => {
    it("returns undefined when the next power of two is not representable", () => {
        expect(getNextPowerOfTwo(Number.MAX_VALUE)).toBeUndefined();
    });
});
