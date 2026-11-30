import fc from "fast-check";
import { describe, expect, it } from "vitest";
import type { IsPermutationOfArgumentsType } from "./is-permutation-of.type.js";
import { isPermutationOf } from "./is-permutation-of.js";
import { shuffleItems } from "../shuffle-items/shuffle-items.js";

function* generate(): Generator<number, void, unknown> {
    yield 1;
}

describe("isPermutationOf", () => {
    it("matches the same items and multiplicities in any order", () => {
        const isPermutationOfArguments: IsPermutationOfArgumentsType<number> = {
            array: [1, 2, 1],
            other: [1, 1, 2],
        };
        expect(isPermutationOf(isPermutationOfArguments)).toBe(true);
        expect(isPermutationOf({ array: [1, 1], other: [1] })).toBe(false);
        expect(isPermutationOf({ array: [1, 2], other: [1, 2, 2] })).toBe(
            false,
        );
    });

    it("treats NaN as equal to NaN and -0 as equal to 0", () => {
        expect(
            isPermutationOf({
                array: [Number.NaN, 0, Number.NaN],
                other: [-0, Number.NaN, Number.NaN],
            }),
        ).toBe(true);
        expect(
            isPermutationOf({
                array: [Number.NaN, Number.NaN],
                other: [Number.NaN, 1],
            }),
        ).toBe(false);
    });

    it("uses a custom equals function", () => {
        expect(
            isPermutationOf({
                array: ["a", "B", "b"],
                other: ["A", "b", "b"],
                equals: ({ left, right }) =>
                    left.toLowerCase() === right.toLowerCase(),
            }),
        ).toBe(true);
    });

    it("returns false for invalid input and never throws", () => {
        const invalidValues = [
            null,
            {},
            "text",
            new Uint8Array([1]),
            new Set([1]),
            generate(),
        ];
        for (const value of invalidValues) {
            expect(isPermutationOf(value)).toBe(false);
        }
        expect(
            isPermutationOf({
                array: [1],
                other: [1],
                equals: "nope" as never,
            }),
        ).toBe(false);
    });

    it("does not mutate a frozen input", () => {
        const array = Object.freeze([1, 2]);
        const other = Object.freeze([2, 1]);
        expect(isPermutationOf({ array, other })).toBe(true);
        expect(array).toEqual([1, 2]);
        expect(other).toEqual([2, 1]);
    });

    it("treats holes as undefined", () => {
        const sparse: number[] = [];
        sparse[0] = 1;
        sparse[2] = 2;
        expect(
            isPermutationOf({ array: sparse, other: [2, undefined, 1] }),
        ).toBe(true);
    });

    it("accepts a shuffle of the same items", () => {
        fc.assert(
            fc.property(
                fc.array(fc.integer(), { maxLength: 20 }),
                fc.integer(),
                (values, seed) => {
                    const shuffled = shuffleItems({ array: values, seed });
                    expect(
                        isPermutationOf({
                            array: shuffled ?? [],
                            other: values,
                        }),
                    ).toBe(true);
                },
            ),
            { numRuns: 25, seed: 1 },
        );
    });
});

function caseInsensitiveEquals({
    left,
    right,
}: {
    left: string;
    right: string;
}): boolean {
    return left.toLowerCase() === right.toLowerCase();
}

describe("isPermutationOf with a custom equals", () => {
    it("matches case-insensitively with a custom equals", () => {
        expect(
            isPermutationOf({
                array: ["a", "b"],
                other: ["B", "A"],
                equals: caseInsensitiveEquals,
            }),
        ).toEqual(true);
        expect(
            isPermutationOf({ array: ["a", "b"], other: ["B", "A"] }),
        ).toEqual(false);
    });
});

describe("isPermutationOf with a custom equals that finds no match", () => {
    it("returns false when an item has no equal counterpart", () => {
        expect(
            isPermutationOf({
                array: [1, 2],
                other: [1, 3],
                equals: ({ left, right }: { left: number; right: number }) =>
                    left === right,
            }),
        ).toBe(false);
    });
});
