import { describe, expect, it } from "vitest";
import { applyPercentage } from "../index.js";

describe("applyPercentage", () => {
    it("covers the documented behavior", () => {
        expect(applyPercentage({ value: 200, percent: 10 })).toBe(20);
        expect(
            applyPercentage({ value: Number.NaN, percent: 10 }),
        ).toBeUndefined();
    });
});

describe("applyPercentage in depth", () => {
    it.each([
        {
            scenario: "ten percent of 200",
            value: 200,
            percent: 10,
            expected: 20,
        },
        { scenario: "half of 50", value: 50, percent: 50, expected: 25 },
        { scenario: "zero percent", value: 100, percent: 0, expected: 0 },
        {
            scenario: "a negative percent",
            value: 100,
            percent: -10,
            expected: -10,
        },
        {
            scenario: "a negative value",
            value: -200,
            percent: 10,
            expected: -20,
        },
        {
            scenario: "a percent above 100",
            value: 40,
            percent: 250,
            expected: 100,
        },
        {
            scenario: "a decimal result without float drift",
            value: 19.99,
            percent: 10,
            expected: 1.999,
        },
        { scenario: "a zero value", value: 0, percent: 33, expected: 0 },
    ])("applies $scenario", ({ value, percent, expected }) => {
        expect(applyPercentage({ value, percent })).toBe(expected);
    });

    it.each([
        {
            scenario: "an infinite percent",
            value: 100,
            percent: Number.POSITIVE_INFINITY,
        },
        {
            scenario: "an infinite value",
            value: Number.POSITIVE_INFINITY,
            percent: 10,
        },
        { scenario: "a NaN percent", value: 100, percent: Number.NaN },
    ])("returns undefined for $scenario", ({ value, percent }) => {
        expect(applyPercentage({ value, percent })).toBeUndefined();
    });
});

describe("applyPercentage with extreme and invalid input", () => {
    it.each([
        {
            scenario: "a value so large its decimal form has trailing zeros",
            value: 1e21,
            percent: 200,
            expected: 2e21,
        },
        {
            scenario: "a product that overflows a double",
            value: 1e308,
            percent: 1e10,
            expected: undefined,
        },
        {
            scenario: "a NaN percent",
            value: 100,
            percent: Number.NaN,
            expected: undefined,
        },
        {
            scenario: "an infinite percent",
            value: 100,
            percent: Number.POSITIVE_INFINITY,
            expected: undefined,
        },
        {
            scenario: "an infinite value",
            value: Number.NEGATIVE_INFINITY,
            percent: 10,
            expected: undefined,
        },
    ])("handles $scenario", ({ value, percent, expected }) => {
        expect(applyPercentage({ value, percent })).toBe(expected);
    });
});
