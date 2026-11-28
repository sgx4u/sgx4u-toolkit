import { describe, expect, it } from "vitest";
import { getExtent } from "./get-extent.js";

describe("getExtent", () => {
    it("returns undefined for an empty array or a non-array", () => {
        expect(getExtent({ array: [] })).toBeUndefined();
        expect(getExtent({ array: "no" } as never)).toBeUndefined();
    });

    it("keeps the first minimum and the first maximum", () => {
        const values = Object.freeze([2, 1, 3, 1, 3]);
        expect(getExtent({ array: values })).toEqual({ min: 1, max: 3 });
        expect(values).toEqual([2, 1, 3, 1, 3]);
        const low = { n: 0, id: "low" };
        const lowAgain = { n: 0, id: "low-again" };
        const high = { n: 5, id: "high" };
        const highAgain = { n: 5, id: "high-again" };
        expect(
            getExtent({
                array: [low, high, lowAgain, highAgain],
                by: "n",
            }),
        ).toEqual({ min: low, max: high });
    });

    it("returns the same item as min and max for a single item", () => {
        expect(getExtent({ array: [7] })).toEqual({ min: 7, max: 7 });
        expect(getExtent({ array: [{ n: 1 }], by: "n" })).toEqual({
            min: { n: 1 },
            max: { n: 1 },
        });
    });

    it("handles negative numbers, bigints and strings", () => {
        expect(getExtent({ array: [-5, -1, -9] })).toEqual({
            min: -9,
            max: -1,
        });
        expect(getExtent({ array: [3n, -2n, 10n] })).toEqual({
            min: -2n,
            max: 10n,
        });
        expect(getExtent({ array: ["pear", "apple", "fig"] })).toEqual({
            min: "apple",
            max: "pear",
        });
    });

    it("throws a TypeError when by is not an iteratee", () => {
        expect(() => getExtent({ array: [1, 2], by: 1.5 as never })).toThrow(
            TypeError,
        );
    });

    it("compares items directly when by is omitted", () => {
        expect(getExtent({ array: ["b", "a", "c"] })).toEqual({
            min: "a",
            max: "c",
        });
    });
});
