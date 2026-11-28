import { describe, expect, it } from "vitest";
import { decreaseByPercentage } from "../index.js";

describe("decreaseByPercentage", () => {
    it("covers the documented behavior", () => {
        expect(decreaseByPercentage({ value: 200, percent: 10 })).toBe(180);
    });
});

describe("decreaseByPercentage in depth", () => {
    it.each([
        {
            scenario: "ten percent off 200",
            value: 200,
            percent: 10,
            expected: 180,
        },
        { scenario: "all of the value", value: 100, percent: 100, expected: 0 },
        {
            scenario: "more than all of the value",
            value: 100,
            percent: 150,
            expected: -50,
        },
        {
            scenario: "a fractional percent",
            value: 80,
            percent: 12.5,
            expected: 70,
        },
        { scenario: "zero percent", value: 100, percent: 0, expected: 100 },
        {
            scenario: "a negative percent, which increases",
            value: 100,
            percent: -10,
            expected: 110,
        },
        {
            scenario: "a negative value",
            value: -100,
            percent: 10,
            expected: -90,
        },
    ])("decreases by $scenario", ({ value, percent, expected }) => {
        expect(decreaseByPercentage({ value, percent })).toBe(expected);
    });

    it.each([
        { scenario: "a NaN value", value: Number.NaN, percent: 10 },
        {
            scenario: "an infinite percent",
            value: 10,
            percent: Number.POSITIVE_INFINITY,
        },
    ])("returns undefined for $scenario", ({ value, percent }) => {
        expect(decreaseByPercentage({ value, percent })).toBeUndefined();
    });
});
