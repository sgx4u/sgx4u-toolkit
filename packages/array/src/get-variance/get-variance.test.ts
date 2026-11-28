import { describe, expect, it } from "vitest";
import { getVariance } from "./get-variance.js";

describe("getVariance", () => {
    it("returns undefined for an empty array or a non-array", () => {
        expect(getVariance({ array: [] })).toBeUndefined();
        expect(getVariance(undefined as never)).toBeUndefined();
    });

    it("uses the population variance unless sample is true", () => {
        const values = Object.freeze([1, 2, 3]);
        expect(getVariance({ array: values })).toBeCloseTo(2 / 3);
        expect(getVariance({ array: values, sample: true })).toBe(1);
        expect(getVariance({ array: [5] })).toBe(0);
        expect(getVariance({ array: [5], sample: true })).toBeUndefined();
        expect(values).toEqual([1, 2, 3]);
    });

    it("throws when sample is not a boolean or an item is not numeric", () => {
        expect(() =>
            getVariance({ array: [1], sample: "yes" as never }),
        ).toThrow(TypeError);
        expect(() => getVariance({ array: [1, "2"] })).toThrow(TypeError);
    });
});

describe("getVariance with a non-array array", () => {
    it.each([
        { scenario: "a string", array: "abc" },
        { scenario: "undefined", array: undefined },
        { scenario: "an array-like object", array: { length: 1, 0: 1 } },
    ])("returns undefined for $scenario", ({ array }) => {
        expect(
            getVariance({
                array,
                predicate: () => true,
                isBetter: () => true,
            } as never),
        ).toBeUndefined();
    });
});

describe("getVariance by iteratee", () => {
    it("reads each number through by", () => {
        expect(getVariance({ array: [{ n: 1 }, { n: 3 }], by: "n" })).toBe(1);
    });

    it("throws a type error when by is not an iteratee", () => {
        expect(() => getVariance({ array: [1], by: 5 as never })).toThrow(
            TypeError,
        );
    });
});
