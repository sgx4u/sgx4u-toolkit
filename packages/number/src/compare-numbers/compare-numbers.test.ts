import { describe, expect, it } from "vitest";
import { compareNumbers } from "../index.js";

describe("compareNumbers", () => {
    it("covers the documented behavior", () => {
        expect(compareNumbers({ first: 1, second: 2 })).toBe(-1);
        expect(compareNumbers({ first: 2, second: 1 })).toBe(1);
        expect(compareNumbers({ first: -0, second: 0 })).toBe(0);
        expect(
            compareNumbers({ first: Number.NaN, second: 1 }),
        ).toBeUndefined();
        expect(
            compareNumbers({
                first: 1 as unknown as number,
                second: "1" as unknown as number,
            }),
        ).toBeUndefined();
    });
});

describe("compareNumbers in depth", () => {
    it.each([
        {
            scenario: "a smaller first value",
            first: 1,
            second: 2,
            expected: -1,
        },
        { scenario: "a larger first value", first: 2, second: 1, expected: 1 },
        { scenario: "equal values", first: 3, second: 3, expected: 0 },
        { scenario: "negatives", first: -5, second: -2, expected: -1 },
        {
            scenario: "a negative and a positive",
            first: -1,
            second: 1,
            expected: -1,
        },
        { scenario: "-0 and 0", first: -0, second: 0, expected: 0 },
        {
            scenario: "Infinity and a finite value",
            first: Number.POSITIVE_INFINITY,
            second: 1e308,
            expected: 1,
        },
        {
            scenario: "negative Infinity and a finite value",
            first: Number.NEGATIVE_INFINITY,
            second: -1e308,
            expected: -1,
        },
        {
            scenario: "two Infinities",
            first: Number.POSITIVE_INFINITY,
            second: Number.POSITIVE_INFINITY,
            expected: 0,
        },
        {
            scenario: "values that differ by the smallest step",
            first: 1,
            second: 1 + Number.EPSILON,
            expected: -1,
        },
    ])("compares $scenario", ({ first, second, expected }) => {
        expect(compareNumbers({ first, second })).toBe(expected);
    });

    it("is antisymmetric", () => {
        expect(compareNumbers({ first: 4, second: 9 })).toBe(
            -(compareNumbers({ first: 9, second: 4 }) ?? 0),
        );
    });

    it("works as an array sort comparator", () => {
        const values = [3, -1, 10, 2, -0, 0];

        values.sort((first, second) => compareNumbers({ first, second }) ?? 0);

        expect(values).toEqual([-1, -0, 0, 2, 3, 10]);
    });

    it.each([
        { scenario: "NaN first", first: Number.NaN, second: 1 },
        { scenario: "NaN second", first: 1, second: Number.NaN },
        { scenario: "a string", first: "1" as unknown as number, second: 1 },
        { scenario: "a bigint", first: 1n as unknown as number, second: 1 },
        { scenario: "null", first: null as unknown as number, second: 1 },
    ])("returns undefined for $scenario", ({ first, second }) => {
        expect(compareNumbers({ first, second })).toBeUndefined();
    });
});
