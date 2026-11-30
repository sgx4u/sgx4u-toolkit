import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { getTail } from "./get-tail.js";
import { getFirst } from "../get-first/get-first.js";

function* oneNumber(): Generator<number> {
    yield 1;
}

describe("getTail", () => {
    it("returns every item except the first", () => {
        const input = Object.freeze([1, 2, 3]);
        const result = getTail(input);

        expect(result).toEqual([2, 3]);
        expect(result).not.toBe(input);
        expect(getTail([1])).toEqual([]);
        expect(getTail([])).toEqual([]);
        expect(input).toEqual([1, 2, 3]);
    });

    it("copies a hole as undefined", () => {
        const sparse: number[] = [];
        sparse[0] = 1;
        sparse[2] = 3;
        expect(getTail(sparse)).toEqual([undefined, 3]);
    });

    it("returns undefined for invalid input", () => {
        expect(getTail(null)).toBeUndefined();
        expect(getTail({})).toBeUndefined();
        expect(getTail("text")).toBeUndefined();
        expect(getTail(new Uint8Array([1]))).toBeUndefined();
        expect(getTail(new Set([1]))).toBeUndefined();
        expect(getTail(oneNumber())).toBeUndefined();
    });

    it("follows getFirst for every dense array", () => {
        fc.assert(
            fc.property(fc.array(fc.integer(), { maxLength: 20 }), (values) => {
                const first = getFirst(values);
                const tail = getTail(values);
                if (values.length === 0) {
                    expect(first).toBeUndefined();
                    expect(tail).toEqual([]);
                    return;
                }

                expect([first, ...(tail ?? [])]).toEqual(values);
            }),
            { numRuns: 25, seed: 1 },
        );
    });
});
