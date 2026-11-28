import { describe, expect, it } from "vitest";
import { getRemainder } from "../index.js";

describe("getRemainder", () => {
    it("covers the documented behavior", () => {
        expect(getRemainder({ dividend: 5, divisor: 2 })).toBe(1);
        expect(getRemainder({ dividend: -5, divisor: 2 })).toBe(-1);
        expect(getRemainder({ dividend: 5, divisor: 0 })).toBeUndefined();
        expect(getRemainder({ dividend: 5, divisor: -0 })).toBeUndefined();
    });
});

describe("getRemainder in depth", () => {
    it.each([
        {
            scenario: "a positive dividend and divisor",
            dividend: 7,
            divisor: 3,
            expected: 1,
        },
        {
            scenario: "a negative dividend, keeping its sign",
            dividend: -7,
            divisor: 3,
            expected: -1,
        },
        {
            scenario: "a negative divisor, keeping the dividend sign",
            dividend: 7,
            divisor: -3,
            expected: 1,
        },
        { scenario: "two negatives", dividend: -7, divisor: -3, expected: -1 },
        { scenario: "an exact multiple", dividend: 9, divisor: 3, expected: 0 },
        {
            scenario: "a dividend smaller than the divisor",
            dividend: 2,
            divisor: 5,
            expected: 2,
        },
        {
            scenario: "a fractional dividend",
            dividend: 5.5,
            divisor: 2,
            expected: 1.5,
        },
    ])(
        "returns the remainder for $scenario",
        ({ dividend, divisor, expected }) => {
            expect(getRemainder({ dividend, divisor })).toBe(expected);
        },
    );

    it.each([
        { scenario: "a NaN dividend", dividend: Number.NaN, divisor: 2 },
        {
            scenario: "an infinite dividend",
            dividend: Number.POSITIVE_INFINITY,
            divisor: 2,
        },
        {
            scenario: "an infinite divisor",
            dividend: 2,
            divisor: Number.NEGATIVE_INFINITY,
        },
    ])("returns undefined for $scenario", ({ dividend, divisor }) => {
        expect(getRemainder({ dividend, divisor })).toBeUndefined();
    });
});
