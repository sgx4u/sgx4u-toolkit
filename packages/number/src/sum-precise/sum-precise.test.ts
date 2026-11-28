import { describe, expect, it } from "vitest";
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
