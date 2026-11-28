import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { sumPrecise } from "../index.js";

describe("sumPrecise", () => {
    it("covers the documented behavior", () => {
        expect(sumPrecise([])).toBe(0);
        expect(sumPrecise([1e20, 0.1, -1e20])).toBe(0.1);
        expect(sumPrecise([0.1, 0.2])).toBe(0.1 + 0.2);
        expect(Object.is(sumPrecise([-0]), -0)).toBe(true);
        expect(sumPrecise([Number.NaN])).toBeUndefined();
        const math = Math as Math & {
            sumPrecise?: (items: Iterable<number>) => number;
        };
        const original = math.sumPrecise;
        math.sumPrecise = (items) =>
            [...items].reduce((total, value) => total + value, 0);
        expect(sumPrecise([1, 2, 3])).toBe(6);
        if (original === undefined) {
            delete math.sumPrecise;
        } else {
            math.sumPrecise = original;
        }
    });
});

describe("sumPrecise in depth", () => {
    it.each([
        {
            scenario: "three decimals that drift in plain addition",
            values: [0.1, 0.2, 0.3],
            expected: 0.6,
        },
        {
            scenario: "a huge value cancelling out",
            values: [1e100, 1, -1e100],
            expected: 1,
        },
        { scenario: "one value", values: [5], expected: 5 },
        { scenario: "integers", values: [1, 2, 3], expected: 6 },
        { scenario: "negative values", values: [-1.5, -2.5], expected: -4 },
        { scenario: "values that cancel", values: [3, -3], expected: 0 },
    ])("sums $scenario", ({ values, expected }) => {
        expect(sumPrecise(values)).toBe(expected);
    });

    it.each([
        { scenario: "Infinity", values: [1, Number.POSITIVE_INFINITY] },
        {
            scenario: "negative Infinity",
            values: [Number.NEGATIVE_INFINITY, 1],
        },
        { scenario: "NaN in the middle", values: [1, Number.NaN, 2] },
    ])("returns undefined for $scenario", ({ values }) => {
        expect(sumPrecise(values)).toBeUndefined();
    });

    it("does not change the list it receives", () => {
        const values = Object.freeze([0.1, 0.2]);

        sumPrecise(values);

        expect(values).toEqual([0.1, 0.2]);
    });
});

describe("sumPrecise exact summation without a native implementation", () => {
    const math = Math as Math & {
        sumPrecise?: (items: Iterable<number>) => number;
    };
    let originalSumPrecise: typeof math.sumPrecise;

    beforeEach(() => {
        originalSumPrecise = math.sumPrecise;
        delete math.sumPrecise;
    });

    afterEach(() => {
        if (originalSumPrecise !== undefined) {
            math.sumPrecise = originalSumPrecise;
        }
    });

    it.each([
        {
            scenario: "a sum that rounds up into the next power of two",
            values: [9007199254740991, 0.5, 0.25],
            expected: 9007199254740992,
        },
        {
            scenario: "a cancellation that leaves few bits",
            values: [1.5, -1.25],
            expected: 0.25,
        },
        {
            scenario: "a tie that rounds to the even neighbor below",
            values: [2 ** 53, 1],
            expected: 2 ** 53,
        },
        {
            scenario: "a tie that rounds to the even neighbor above",
            values: [2 ** 53 + 2, 1],
            expected: 2 ** 53 + 4,
        },
        {
            scenario: "a sum just above half a unit that rounds up",
            values: [2 ** 53, 1, 2 ** -10],
            expected: 2 ** 53 + 2,
        },
        {
            scenario: "a sum just below half a unit that rounds down",
            values: [2 ** 53, 0.5, 2 ** -10],
            expected: 2 ** 53,
        },
        {
            scenario:
                "the largest double plus half a unit that rounds to Infinity",
            values: [Number.MAX_VALUE, 2 ** 970],
            expected: Number.POSITIVE_INFINITY,
        },
        {
            scenario: "the most negative double minus half a unit",
            values: [-Number.MAX_VALUE, -(2 ** 970)],
            expected: Number.NEGATIVE_INFINITY,
        },
        {
            scenario: "two of the largest doubles",
            values: [Number.MAX_VALUE, Number.MAX_VALUE],
            expected: Number.POSITIVE_INFINITY,
        },
        {
            scenario: "two of the most negative doubles",
            values: [-Number.MAX_VALUE, -Number.MAX_VALUE],
            expected: Number.NEGATIVE_INFINITY,
        },
        {
            scenario: "the smallest subnormal",
            values: [5e-324],
            expected: 5e-324,
        },
        {
            scenario: "a negative subnormal",
            values: [-5e-324],
            expected: -5e-324,
        },
        {
            scenario: "two subnormals",
            values: [5e-324, 5e-324],
            expected: 1e-323,
        },
        {
            scenario: "the smallest normal minus the smallest subnormal",
            values: [2.2250738585072014e-308, -5e-324],
            expected: 2.225073858507201e-308,
        },
        {
            scenario: "values that cancel exactly",
            values: [1, -1],
            expected: 0,
        },
        {
            scenario: "a positive and a negative zero",
            values: [0, -0],
            expected: 0,
        },
    ])("sums $scenario", ({ values, expected }) => {
        expect(sumPrecise(values)).toBe(expected);
    });

    it("keeps negative zero when every value is negative zero", () => {
        expect(Object.is(sumPrecise([-0, -0]), -0)).toBe(true);
    });

    it("returns undefined for a non-finite value", () => {
        expect(sumPrecise([1, Number.POSITIVE_INFINITY])).toBeUndefined();
    });
});

describe("sumPrecise exact engine edge cases", () => {
    it("falls back to exact summation and returns the sum of cancelling values", () => {
        const math = Math as Math & {
            sumPrecise?: (items: Iterable<number>) => number;
        };
        const original = math.sumPrecise;
        delete math.sumPrecise;
        try {
            expect(sumPrecise([1e20, 0.1, -1e20])).toBe(0.1);
            expect(sumPrecise([0.1, 0.2])).toBe(0.1 + 0.2);
            expect(sumPrecise([1, -1])).toBe(0);
            expect(Object.is(sumPrecise([-0]), -0)).toBe(true);
            expect(sumPrecise([Number.NaN])).toBeUndefined();
        } finally {
            if (original !== undefined) math.sumPrecise = original;
        }
    });
});
