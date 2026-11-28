import { describe, expect, it } from "vitest";
import { median } from "../index.js";

describe("median", () => {
    it("covers the documented behavior", () => {
        const values = [3, 1, 2];
        expect(median(values)).toBe(2);
        expect(values).toEqual([3, 1, 2]);
        expect(median([1, 2, 3, 4])).toBe(2.5);
        expect(median([])).toBeUndefined();
        expect(median([1, Number.NaN])).toBeUndefined();
    });
});

describe("median edge cases", () => {
    it.each([
        { scenario: "one value", values: [7], expected: 7 },
        {
            scenario: "an odd count in any order",
            values: [9, 1, 5],
            expected: 5,
        },
        { scenario: "an even count", values: [4, 1, 3, 2], expected: 2.5 },
        { scenario: "negative values", values: [-3, -1], expected: -2 },
        { scenario: "an empty list", values: [], expected: undefined },
        {
            scenario: "a non-finite value",
            values: [1, Number.NaN, 3],
            expected: undefined,
        },
    ])("handles $scenario", ({ values, expected }) => {
        expect(median(values)).toBe(expected);
    });

    it("does not mutate the input", () => {
        const values = [3, 1, 2];
        median(values);

        expect(values).toEqual([3, 1, 2]);
    });
});

describe("median edge cases", () => {
    it.each([
        { scenario: "one value", values: [7], expected: 7 },
        {
            scenario: "an odd count in any order",
            values: [9, 1, 5],
            expected: 5,
        },
        { scenario: "an even count", values: [4, 1, 3, 2], expected: 2.5 },
        { scenario: "negative values", values: [-3, -1], expected: -2 },
        { scenario: "an empty list", values: [], expected: undefined },
        {
            scenario: "a non-finite value",
            values: [1, Number.NaN, 3],
            expected: undefined,
        },
    ])("handles $scenario", ({ values, expected }) => {
        expect(median(values)).toBe(expected);
    });

    it("does not mutate the input", () => {
        const values = [3, 1, 2];
        median(values);

        expect(values).toEqual([3, 1, 2]);
    });
});
