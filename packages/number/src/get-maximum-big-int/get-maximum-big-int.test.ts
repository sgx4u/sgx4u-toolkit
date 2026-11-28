import { describe, expect, it } from "vitest";
import { getMaximumBigInt } from "../index.js";

describe("getMaximumBigInt", () => {
    it("covers the documented behavior", () => {
        expect(getMaximumBigInt([3n, 1n])).toBe(3n);
        expect(getMaximumBigInt([])).toBeUndefined();
    });
});

describe("getMaximumBigInt with no values", () => {
    it("returns undefined for an empty list", () => {
        expect(getMaximumBigInt([])).toBeUndefined();
    });
});

describe("getMaximumBigInt ordering", () => {
    it.each([
        { scenario: "an ascending list", values: [1n, 2n, 3n], expected: 3n },
        {
            scenario: "the largest in the middle",
            values: [1n, 9n, 3n],
            expected: 9n,
        },
        { scenario: "negative values", values: [-5n, -2n, -9n], expected: -2n },
    ])("finds the maximum of $scenario", ({ values, expected }) => {
        expect(getMaximumBigInt(values)).toBe(expected);
    });
});
