import { describe, expect, it } from "vitest";
import { medianBy } from "../index.js";

describe("medianBy", () => {
    it("covers the documented behavior", () => {
        expect(medianBy({ values: [3, 1, 2], iteratee: (item) => item })).toBe(
            2,
        );
    });

    it("averages the middle pair of an even list and leaves the input unchanged", () => {
        const values = [4, 1, 3, 2];
        expect(medianBy({ values, iteratee: (item) => item })).toBe(2.5);
        expect(values).toEqual([4, 1, 3, 2]);
    });

    it("returns undefined for an empty list or a non-finite mapping", () => {
        expect(
            medianBy({ values: [], iteratee: (item) => item }),
        ).toBeUndefined();
        expect(
            medianBy({
                values: [1, 2],
                iteratee: () => Number.NaN,
            }),
        ).toBeUndefined();
    });
});
