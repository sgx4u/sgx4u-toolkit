import { describe, expect, it } from "vitest";
import { increaseByPercentage } from "../index.js";

describe("increaseByPercentage", () => {
    it("covers the documented behavior", () => {
        expect(increaseByPercentage({ value: 200, percent: 10 })).toBe(220);
    });
});

describe("increaseByPercentage in depth", () => {
    it.each([
        {
            scenario: "ten percent on 200",
            value: 200,
            percent: 10,
            expected: 220,
        },
        {
            scenario: "a hundred percent",
            value: 50,
            percent: 100,
            expected: 100,
        },
        {
            scenario: "a fractional percent",
            value: 80,
            percent: 12.5,
            expected: 90,
        },
        { scenario: "zero percent", value: 100, percent: 0, expected: 100 },
        {
            scenario: "a negative percent, which decreases",
            value: 100,
            percent: -50,
            expected: 50,
        },
        { scenario: "a zero value", value: 0, percent: 10, expected: 0 },
        {
            scenario: "a negative value",
            value: -100,
            percent: 10,
            expected: -110,
        },
    ])("increases by $scenario", ({ value, percent, expected }) => {
        expect(increaseByPercentage({ value, percent })).toBe(expected);
    });

    it.each([
        { scenario: "a NaN value", value: Number.NaN, percent: 10 },
        {
            scenario: "an infinite percent",
            value: 10,
            percent: Number.POSITIVE_INFINITY,
        },
    ])("returns undefined for $scenario", ({ value, percent }) => {
        expect(increaseByPercentage({ value, percent })).toBeUndefined();
    });
});

describe("increaseByPercentage with invalid input", () => {
    it("returns undefined when the value is NaN", () => {
        expect(
            increaseByPercentage({ value: Number.NaN, percent: 10 }),
        ).toBeUndefined();
    });
});
