import { describe, expect, it } from "vitest";
import { roundToIncrement } from "../index.js";

describe("roundToIncrement", () => {
    it("covers the documented behavior", () => {
        expect(roundToIncrement({ value: 7, increment: 5 })).toBe(5);
        expect(roundToIncrement({ value: 8, increment: 5 })).toBe(10);
        expect(roundToIncrement({ value: 1, increment: 0 })).toBeUndefined();
        expect(
            roundToIncrement({ value: Number.NaN, increment: 1 }),
        ).toBeUndefined();
    });
});

describe("roundToIncrement in depth", () => {
    it.each([
        {
            scenario: "down to a multiple of 5",
            value: 7,
            increment: 5,
            expected: 5,
        },
        {
            scenario: "up to a multiple of 5",
            value: 8,
            increment: 5,
            expected: 10,
        },
        {
            scenario: "a tie, rounding away from zero",
            value: 2.5,
            increment: 5,
            expected: 5,
        },
        { scenario: "a negative value", value: -7, increment: 5, expected: -5 },
        {
            scenario: "a decimal increment without float drift",
            value: 0.37,
            increment: 0.05,
            expected: 0.35,
        },
        {
            scenario: "a currency step of 0.25",
            value: 1.13,
            increment: 0.25,
            expected: 1.25,
        },
        {
            scenario: "a value that is already a multiple",
            value: 15,
            increment: 5,
            expected: 15,
        },
        {
            scenario: "an increment of 1",
            value: 2.4,
            increment: 1,
            expected: 2,
        },
        {
            scenario: "a large increment",
            value: 1234,
            increment: 1000,
            expected: 1000,
        },
    ])("rounds $scenario", ({ value, increment, expected }) => {
        expect(roundToIncrement({ value, increment })).toBe(expected);
    });

    it.each([
        { mode: "ceil" as const, expected: 10 },
        { mode: "floor" as const, expected: 5 },
        { mode: "trunc" as const, expected: 5 },
        { mode: "halfEven" as const, expected: 10 },
    ])("rounds 7.5 to a multiple of 5 in $mode mode", ({ mode, expected }) => {
        expect(roundToIncrement({ value: 7.5, increment: 5, mode })).toBe(
            expected,
        );
    });

    it.each([
        { scenario: "a zero increment", increment: 0 },
        { scenario: "a negative increment", increment: -5 },
        { scenario: "a NaN increment", increment: Number.NaN },
    ])("returns undefined for $scenario", ({ increment }) => {
        expect(roundToIncrement({ value: 7, increment })).toBeUndefined();
    });

    it("throws a RangeError for an unknown mode", () => {
        expect(() =>
            roundToIncrement({
                value: 7,
                increment: 5,
                mode: "banker" as never,
            }),
        ).toThrow(RangeError);
    });
});

describe("roundToIncrement with an overflowing quotient", () => {
    it("returns undefined when value divided by increment overflows", () => {
        expect(
            roundToIncrement({ value: 1e308, increment: 1e-10 }),
        ).toBeUndefined();
    });
});
