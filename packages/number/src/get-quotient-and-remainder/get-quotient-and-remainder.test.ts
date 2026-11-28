import { describe, expect, it } from "vitest";
import { getQuotientAndRemainder } from "../index.js";

describe("getQuotientAndRemainder", () => {
    it("covers the documented behavior", () => {
        expect(getQuotientAndRemainder({ dividend: 5, divisor: 2 })).toEqual({
            quotient: 2,
            remainder: 1,
        });
        expect(
            getQuotientAndRemainder({ dividend: 5, divisor: 0 }),
        ).toBeUndefined();
    });
});

describe("getQuotientAndRemainder in depth", () => {
    it.each([
        {
            scenario: "a positive division",
            dividend: 17,
            divisor: 5,
            quotient: 3,
            remainder: 2,
        },
        {
            scenario: "a negative dividend, truncating toward zero",
            dividend: -17,
            divisor: 5,
            quotient: -3,
            remainder: -2,
        },
        {
            scenario: "a negative divisor",
            dividend: 17,
            divisor: -5,
            quotient: -3,
            remainder: 2,
        },
        {
            scenario: "two negatives",
            dividend: -17,
            divisor: -5,
            quotient: 3,
            remainder: -2,
        },
        {
            scenario: "an exact division",
            dividend: 20,
            divisor: 5,
            quotient: 4,
            remainder: 0,
        },
        {
            scenario: "a dividend smaller than the divisor",
            dividend: 3,
            divisor: 5,
            quotient: 0,
            remainder: 3,
        },
    ])(
        "returns the pair for $scenario",
        ({ dividend, divisor, quotient, remainder }) => {
            const result = getQuotientAndRemainder({ dividend, divisor });

            expect(result?.quotient).toBe(quotient);
            expect(result?.remainder).toBe(remainder);
            expect(
                (result?.quotient ?? 0) * divisor + (result?.remainder ?? 0),
            ).toBe(dividend);
        },
    );

    it.each([
        { scenario: "a divisor of -0", dividend: 5, divisor: -0 },
        { scenario: "a NaN dividend", dividend: Number.NaN, divisor: 2 },
        {
            scenario: "an infinite dividend",
            dividend: Number.POSITIVE_INFINITY,
            divisor: 2,
        },
    ])("returns undefined for $scenario", ({ dividend, divisor }) => {
        expect(getQuotientAndRemainder({ dividend, divisor })).toBeUndefined();
    });
});
