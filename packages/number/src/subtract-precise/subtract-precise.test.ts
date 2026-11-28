import { describe, expect, it } from "vitest";
import { subtractPrecise } from "../index.js";

describe("subtractPrecise", () => {
    it("covers the documented behavior", () => {
        expect(subtractPrecise({ first: 0.3, second: 0.1 })).toBe(0.2);
    });
});

describe("subtractPrecise in depth", () => {
    it.each([
        {
            scenario: "decimals that float subtraction gets wrong",
            first: 0.3,
            second: 0.1,
            expected: 0.2,
        },
        {
            scenario: "a result of 0.1 from 1.1 and 1",
            first: 1.1,
            second: 1,
            expected: 0.1,
        },
        {
            scenario: "a negative result",
            first: 0.1,
            second: 0.3,
            expected: -0.2,
        },
        { scenario: "equal values", first: 1.5, second: 1.5, expected: 0 },
        {
            scenario: "subtracting a negative",
            first: 0.1,
            second: -0.2,
            expected: 0.3,
        },
        { scenario: "subtracting zero", first: 4.2, second: 0, expected: 4.2 },
        { scenario: "integers", first: 10, second: 3, expected: 7 },
    ])("subtracts $scenario", ({ first, second, expected }) => {
        expect(subtractPrecise({ first, second })).toBe(expected);
    });

    it.each([
        { scenario: "NaN", first: Number.NaN, second: 1 },
        { scenario: "Infinity", first: Number.POSITIVE_INFINITY, second: 1 },
        { scenario: "a NaN second value", first: 1, second: Number.NaN },
    ])("returns undefined for $scenario", ({ first, second }) => {
        expect(subtractPrecise({ first, second })).toBeUndefined();
    });
});

describe("subtractPrecise decimal arithmetic", () => {
    it("subtracts 0.1 from 0.3 to exactly 0.2", () => {
        expect(subtractPrecise({ first: 0.3, second: 0.1 })).toBe(0.2);
    });
});
