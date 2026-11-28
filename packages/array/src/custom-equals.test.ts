import { describe, expect, it } from "vitest";
import { countOccurrences } from "./count-occurrences/count-occurrences.js";
import { diffArraySequence } from "./diff-array-sequence/diff-array-sequence.js";
import { diffArrays } from "./diff-arrays/diff-arrays.js";
import { diffArraysByKey } from "./diff-arrays-by-key/diff-arrays-by-key.js";
import { findDuplicateIndexes } from "./find-duplicate-indexes/find-duplicate-indexes.js";
import { findDuplicateItems } from "./find-duplicate-items/find-duplicate-items.js";
import { getDifference } from "./get-difference/get-difference.js";
import { getIndexOf } from "./get-index-of/get-index-of.js";
import { getIntersection } from "./get-intersection/get-intersection.js";
import { getLastIndexOf } from "./get-last-index-of/get-last-index-of.js";
import { getLongestCommonPrefix } from "./get-longest-common-prefix/get-longest-common-prefix.js";
import { getLongestCommonSubsequence } from "./get-longest-common-subsequence/get-longest-common-subsequence.js";
import { getLongestCommonSuffix } from "./get-longest-common-suffix/get-longest-common-suffix.js";
import { getSymmetricDifference } from "./get-symmetric-difference/get-symmetric-difference.js";
import { getUnion } from "./get-union/get-union.js";
import { getUniqueItems } from "./get-unique-items/get-unique-items.js";
import { isDisjoint } from "./is-disjoint/is-disjoint.js";
import { isEqualArray } from "./is-equal-array/is-equal-array.js";
import { isPermutationOf } from "./is-permutation-of/is-permutation-of.js";
import { isSubset } from "./is-subset/is-subset.js";
import { isSuperset } from "./is-superset/is-superset.js";
import { isUnique } from "./is-unique/is-unique.js";
import { removeItems } from "./remove-items/remove-items.js";
import { replaceItem } from "./replace-item/replace-item.js";
import { toggleItem } from "./toggle-item/toggle-item.js";
import { withoutValues } from "./without-values/without-values.js";

/**
 * Many functions take a custom `equals`. Without it they compare with
 * SameValueZero, so `"a"` and `"A"` differ. Each case runs the call with a
 * case-insensitive comparator and again without one, so the comparator is
 * proven to be what changes the result.
 */
function equals({ left, right }: { left: string; right: string }): boolean {
    return left.toLowerCase() === right.toLowerCase();
}

const letters = ["a", "A", "b"];

describe("custom equals", () => {
    it.each([
        {
            name: "countOccurrences",
            withComparator: () =>
                countOccurrences({ array: letters, value: "a", equals }),
            withoutComparator: () =>
                countOccurrences({ array: letters, value: "a" }),
            expected: 2,
            baseline: 1,
        },
        {
            name: "diffArrays",
            withComparator: () =>
                diffArrays({ first: ["a", "b"], second: ["A", "c"], equals }),
            withoutComparator: () =>
                diffArrays({ first: ["a", "b"], second: ["A", "c"] }),
            expected: { added: ["c"], removed: ["b"] },
            baseline: { added: ["A", "c"], removed: ["a", "b"] },
        },
        {
            name: "diffArraySequence",
            withComparator: () =>
                diffArraySequence({
                    first: ["a", "b", "c"],
                    second: ["A", "c"],
                    equals,
                }),
            withoutComparator: () =>
                diffArraySequence({
                    first: ["a", "b", "c"],
                    second: ["A", "c"],
                }),
            expected: [
                { type: "keep", items: ["A"] },
                { type: "remove", items: ["b"] },
                { type: "keep", items: ["c"] },
            ],
            baseline: [
                { type: "insert", items: ["A"] },
                { type: "remove", items: ["a", "b"] },
                { type: "keep", items: ["c"] },
            ],
        },
        {
            name: "findDuplicateIndexes",
            withComparator: () =>
                findDuplicateIndexes({
                    array: ["a", "A", "b", "B", "c"],
                    equals,
                }),
            withoutComparator: () =>
                findDuplicateIndexes({ array: ["a", "A", "b", "B", "c"] }),
            expected: [0, 1, 2, 3],
            baseline: [],
        },
        {
            name: "findDuplicateItems",
            withComparator: () =>
                findDuplicateItems({
                    array: ["a", "A", "b", "B", "c"],
                    equals,
                }),
            withoutComparator: () =>
                findDuplicateItems({ array: ["a", "A", "b", "B", "c"] }),
            expected: ["a", "b"],
            baseline: [],
        },
        {
            name: "getDifference",
            withComparator: () =>
                getDifference({
                    array: ["a", "b", "C"],
                    others: [["A"], ["c"]],
                    equals,
                }),
            withoutComparator: () =>
                getDifference({
                    array: ["a", "b", "C"],
                    others: [["A"], ["c"]],
                }),
            expected: ["b"],
            baseline: ["a", "b", "C"],
        },
        {
            name: "getIndexOf",
            withComparator: () =>
                getIndexOf({ array: ["a", "B", "c"], value: "b", equals }),
            withoutComparator: () =>
                getIndexOf({ array: ["a", "B", "c"], value: "b" }),
            expected: 1,
            baseline: undefined,
        },
        {
            name: "getLastIndexOf",
            withComparator: () =>
                getLastIndexOf({ array: ["a", "B", "b"], value: "B", equals }),
            withoutComparator: () =>
                getLastIndexOf({ array: ["a", "B", "b"], value: "B" }),
            expected: 2,
            baseline: 1,
        },
        {
            name: "getIntersection",
            withComparator: () =>
                getIntersection({
                    arrays: [
                        ["a", "B", "c"],
                        ["A", "b"],
                    ],
                    equals,
                }),
            withoutComparator: () =>
                getIntersection({
                    arrays: [
                        ["a", "B", "c"],
                        ["A", "b"],
                    ],
                }),
            expected: ["a", "B"],
            baseline: [],
        },
        {
            name: "getUnion",
            withComparator: () =>
                getUnion({
                    arrays: [
                        ["a", "b"],
                        ["A", "c"],
                    ],
                    equals,
                }),
            withoutComparator: () =>
                getUnion({
                    arrays: [
                        ["a", "b"],
                        ["A", "c"],
                    ],
                }),
            expected: ["a", "b", "c"],
            baseline: ["a", "b", "A", "c"],
        },
        {
            name: "getSymmetricDifference",
            withComparator: () =>
                getSymmetricDifference({
                    arrays: [
                        ["a", "b"],
                        ["A", "c"],
                    ],
                    equals,
                }),
            withoutComparator: () =>
                getSymmetricDifference({
                    arrays: [
                        ["a", "b"],
                        ["A", "c"],
                    ],
                }),
            expected: ["b", "c"],
            baseline: ["a", "b", "A", "c"],
        },
        {
            name: "getUniqueItems keeping the first",
            withComparator: () => getUniqueItems({ array: letters, equals }),
            withoutComparator: () => getUniqueItems({ array: letters }),
            expected: ["a", "b"],
            baseline: ["a", "A", "b"],
        },
        {
            name: "getUniqueItems keeping the last",
            withComparator: () =>
                getUniqueItems({ array: letters, equals, keep: "last" }),
            withoutComparator: () =>
                getUniqueItems({ array: letters, keep: "last" }),
            expected: ["A", "b"],
            baseline: ["a", "A", "b"],
        },
        {
            name: "getLongestCommonPrefix",
            withComparator: () =>
                getLongestCommonPrefix({
                    first: ["a", "B", "x"],
                    second: ["A", "b", "y"],
                    equals,
                }),
            withoutComparator: () =>
                getLongestCommonPrefix({
                    first: ["a", "B", "x"],
                    second: ["A", "b", "y"],
                }),
            expected: ["a", "B"],
            baseline: [],
        },
        {
            name: "getLongestCommonSuffix",
            withComparator: () =>
                getLongestCommonSuffix({
                    first: ["x", "B", "c"],
                    second: ["y", "b", "C"],
                    equals,
                }),
            withoutComparator: () =>
                getLongestCommonSuffix({
                    first: ["x", "B", "c"],
                    second: ["y", "b", "C"],
                }),
            expected: ["B", "c"],
            baseline: [],
        },
        {
            name: "getLongestCommonSubsequence",
            withComparator: () =>
                getLongestCommonSubsequence({
                    first: ["a", "b", "c"],
                    second: ["A", "c"],
                    equals,
                }),
            withoutComparator: () =>
                getLongestCommonSubsequence({
                    first: ["a", "b", "c"],
                    second: ["A", "c"],
                }),
            expected: ["a", "c"],
            baseline: ["c"],
        },
        {
            name: "isDisjoint",
            withComparator: () =>
                isDisjoint({ first: ["a"], second: ["A"], equals }),
            withoutComparator: () =>
                isDisjoint({ first: ["a"], second: ["A"] }),
            expected: false,
            baseline: true,
        },
        {
            name: "isEqualArray",
            withComparator: () =>
                isEqualArray({
                    first: ["a", "b"],
                    second: ["A", "B"],
                    equals,
                }),
            withoutComparator: () =>
                isEqualArray({ first: ["a", "b"], second: ["A", "B"] }),
            expected: true,
            baseline: false,
        },
        {
            name: "isPermutationOf",
            withComparator: () =>
                isPermutationOf({
                    array: ["a", "b"],
                    other: ["B", "A"],
                    equals,
                }),
            withoutComparator: () =>
                isPermutationOf({ array: ["a", "b"], other: ["B", "A"] }),
            expected: true,
            baseline: false,
        },
        {
            name: "isSubset",
            withComparator: () =>
                isSubset({ array: ["a"], of: ["A", "b"], equals }),
            withoutComparator: () => isSubset({ array: ["a"], of: ["A", "b"] }),
            expected: true,
            baseline: false,
        },
        {
            name: "isSuperset",
            withComparator: () =>
                isSuperset({ array: ["A", "b"], of: ["a"], equals }),
            withoutComparator: () =>
                isSuperset({ array: ["A", "b"], of: ["a"] }),
            expected: true,
            baseline: false,
        },
        {
            name: "isUnique",
            withComparator: () => isUnique({ array: ["a", "A"], equals }),
            withoutComparator: () => isUnique({ array: ["a", "A"] }),
            expected: false,
            baseline: true,
        },
        {
            name: "removeItems",
            withComparator: () =>
                removeItems({
                    array: ["a", "B", "c"],
                    values: ["A", "b"],
                    equals,
                }),
            withoutComparator: () =>
                removeItems({ array: ["a", "B", "c"], values: ["A", "b"] }),
            expected: ["c"],
            baseline: ["a", "B", "c"],
        },
        {
            name: "replaceItem for the first match",
            withComparator: () =>
                replaceItem({
                    array: letters,
                    item: "A",
                    replacement: "z",
                    equals,
                }),
            withoutComparator: () =>
                replaceItem({ array: letters, item: "A", replacement: "z" }),
            expected: ["z", "A", "b"],
            baseline: ["a", "z", "b"],
        },
        {
            name: "replaceItem for every match",
            withComparator: () =>
                replaceItem({
                    array: letters,
                    item: "A",
                    replacement: "z",
                    equals,
                    all: true,
                }),
            withoutComparator: () =>
                replaceItem({
                    array: letters,
                    item: "A",
                    replacement: "z",
                    all: true,
                }),
            expected: ["z", "z", "b"],
            baseline: ["a", "z", "b"],
        },
        {
            name: "toggleItem removing a case-insensitive match",
            withComparator: () =>
                toggleItem({ array: ["a", "b"], item: "A", equals }),
            withoutComparator: () =>
                toggleItem({ array: ["a", "b"], item: "A" }),
            expected: ["b"],
            baseline: ["a", "b", "A"],
        },
        {
            name: "withoutValues",
            withComparator: () =>
                withoutValues({
                    array: ["a", "B", "c"],
                    values: ["b"],
                    equals,
                }),
            withoutComparator: () =>
                withoutValues({ array: ["a", "B", "c"], values: ["b"] }),
            expected: ["a", "c"],
            baseline: ["a", "B", "c"],
        },
    ])(
        "$name matches case-insensitively with a comparator",
        ({ withComparator, withoutComparator, expected, baseline }) => {
            expect(withComparator()).toEqual(expected);
            expect(withoutComparator()).toEqual(baseline);
        },
    );

    it("diffArraysByKey uses equals to tell a changed item from an unchanged one", () => {
        type RecordType = { id: string; value: string };
        const equalsByValue = ({
            left,
            right,
        }: {
            left: RecordType;
            right: RecordType;
        }): boolean => left.value.toLowerCase() === right.value.toLowerCase();
        const first = [{ id: "a", value: "X" }];
        const second = [{ id: "a", value: "x" }];

        expect(
            diffArraysByKey({
                first,
                second,
                key: (item) => item.id,
                equals: equalsByValue,
            })?.unchanged,
        ).toHaveLength(1);
        expect(
            diffArraysByKey({ first, second, key: (item) => item.id })?.updated,
        ).toHaveLength(1);
    });

    it("calls equals with the stored item on the left and the searched item on the right", () => {
        const calls: [string, string][] = [];

        replaceItem({
            array: ["a", "b"],
            item: "b",
            replacement: "z",
            equals: ({ left, right }) => {
                calls.push([left, right]);

                return left === right;
            },
        });

        expect(calls.length).toBeGreaterThan(0);
        for (const [left, right] of calls) {
            expect(["a", "b"]).toContain(left);
            expect(right).toBe("b");
        }
    });
});
