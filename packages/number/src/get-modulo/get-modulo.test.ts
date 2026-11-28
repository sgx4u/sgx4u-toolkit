import { describe, expect, it } from "vitest";
import { getModulo } from "../index.js";

describe("getModulo", () => {
    it("covers the documented behavior", () => {
        expect(getModulo({ dividend: -5, divisor: 2 })).toBe(1);
        expect(getModulo({ dividend: 5, divisor: 2 })).toBe(1);
        expect(getModulo({ dividend: 5, divisor: 0 })).toBeUndefined();
    });
});

describe("getModulo in depth", () => {
    it.each([
        {
            scenario: "a negative dividend",
            dividend: -5,
            divisor: 3,
            expected: 1,
        },
        {
            scenario: "a positive dividend",
            dividend: 7,
            divisor: 3,
            expected: 1,
        },
        { scenario: "an exact multiple", dividend: 9, divisor: 3, expected: 0 },
        {
            scenario: "a negative exact multiple",
            dividend: -9,
            divisor: 3,
            expected: 0,
        },
        {
            scenario: "a negative divisor with a positive dividend",
            dividend: 7,
            divisor: -3,
            expected: 1,
        },
        {
            scenario: "a negative divisor with a negative dividend",
            dividend: -7,
            divisor: -3,
            expected: 2,
        },
        {
            scenario: "a dividend smaller than the divisor",
            dividend: 2,
            divisor: 5,
            expected: 2,
        },
        {
            scenario: "a negative dividend smaller than the divisor",
            dividend: -2,
            divisor: 5,
            expected: 3,
        },
        {
            scenario: "a fractional dividend",
            dividend: -0.5,
            divisor: 2,
            expected: 1.5,
        },
        { scenario: "a clock hour", dividend: -1, divisor: 12, expected: 11 },
    ])(
        "returns the non-negative remainder for $scenario",
        ({ dividend, divisor, expected }) => {
            expect(getModulo({ dividend, divisor })).toBe(expected);
        },
    );

    it("never returns a negative result", () => {
        for (let dividend = -20; dividend <= 20; dividend += 1) {
            for (const divisor of [-7, -3, 3, 7]) {
                expect(getModulo({ dividend, divisor })).toBeGreaterThanOrEqual(
                    0,
                );
            }
        }
    });

    it.each([
        { scenario: "a divisor of -0", dividend: 5, divisor: -0 },
        { scenario: "a NaN dividend", dividend: Number.NaN, divisor: 2 },
        {
            scenario: "an infinite divisor",
            dividend: 5,
            divisor: Number.POSITIVE_INFINITY,
        },
    ])("returns undefined for $scenario", ({ dividend, divisor }) => {
        expect(getModulo({ dividend, divisor })).toBeUndefined();
    });
});
