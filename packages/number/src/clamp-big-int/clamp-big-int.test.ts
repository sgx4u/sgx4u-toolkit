import { describe, expect, it } from "vitest";
import { clampBigInt } from "../index.js";

describe("clampBigInt", () => {
    it("covers the documented behavior", () => {
        expect(clampBigInt({ value: 5n, lower: 0n, upper: 3n })).toBe(3n);
        expect(clampBigInt({ value: 1n, lower: 0n, upper: 3n })).toBe(1n);
        expect(() => clampBigInt({ value: 1n, lower: 2n, upper: 1n })).toThrow(
            RangeError,
        );
    });
});

describe("clampBigInt in depth", () => {
    it.each([
        {
            scenario: "a value below the range",
            value: -5n,
            lower: 0n,
            upper: 10n,
            expected: 0n,
        },
        {
            scenario: "a value on the lower bound",
            value: 0n,
            lower: 0n,
            upper: 10n,
            expected: 0n,
        },
        {
            scenario: "a value on the upper bound",
            value: 10n,
            lower: 0n,
            upper: 10n,
            expected: 10n,
        },
        {
            scenario: "equal bounds",
            value: 99n,
            lower: 4n,
            upper: 4n,
            expected: 4n,
        },
        {
            scenario: "a negative range",
            value: -50n,
            lower: -20n,
            upper: -10n,
            expected: -20n,
        },
        {
            scenario: "values beyond the safe integer range",
            value: 10n ** 30n,
            lower: 0n,
            upper: 10n ** 20n,
            expected: 10n ** 20n,
        },
    ])("clamps $scenario", ({ value, lower, upper, expected }) => {
        expect(clampBigInt({ value, lower, upper })).toBe(expected);
    });
});
