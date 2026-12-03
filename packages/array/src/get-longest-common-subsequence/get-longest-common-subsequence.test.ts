import { describe, expect, it } from "vitest";
import { getLongestCommonSubsequence } from "./get-longest-common-subsequence.js";

describe("getLongestCommonSubsequence", () => {
    it("returns items from the first array", () => {
        const first = Object.freeze([1, 2, 3, 4]);
        const second = Object.freeze([2, 4, 6]);
        const shared = getLongestCommonSubsequence({ first, second });
        expect(shared).toEqual([2, 4]);
        expect(shared).not.toBe(first);
        expect(first).toEqual([1, 2, 3, 4]);
        expect(second).toEqual([2, 4, 6]);
    });

    it("returns undefined when either side is not an array", () => {
        expect(
            getLongestCommonSubsequence({ first: null, second: [1] } as never),
        ).toBeUndefined();
    });

    it("returns an empty array when nothing is shared", () => {
        expect(
            getLongestCommonSubsequence({ first: [1], second: [2] }),
        ).toEqual([]);
        expect(getLongestCommonSubsequence({ first: [], second: [] })).toEqual(
            [],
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

describe("getLongestCommonSubsequence with a custom equals", () => {
    it("matches case-insensitively with a custom equals", () => {
        expect(
            getLongestCommonSubsequence({
                first: ["a", "b", "c"],
                second: ["A", "c"],
                equals: caseInsensitiveEquals,
            }),
        ).toEqual(["a", "c"]);
        expect(
            getLongestCommonSubsequence({
                first: ["a", "b", "c"],
                second: ["A", "c"],
            }),
        ).toEqual(["c"]);
    });
});

describe("getLongestCommonSubsequence with a missing arguments object", () => {
    it.each([
        { scenario: "null", input: null },
        { scenario: "undefined", input: undefined },
        { scenario: "a number", input: 5 },
    ])("returns undefined for $scenario", ({ input }) => {
        expect(getLongestCommonSubsequence(input as never)).toBeUndefined();
    });
});

describe("getLongestCommonSubsequence shared prefix", () => {
    it("compares each item of two equal arrays once", () => {
        const items = Array.from({ length: 1000 }, (_, index) => index);
        let comparisons = 0;
        const subsequence = getLongestCommonSubsequence({
            first: items,
            second: [...items],
            equals: ({ left, right }) => {
                comparisons += 1;
                return left === right;
            },
        });
        expect(subsequence).toEqual(items);
        expect(comparisons).toBe(1000);
    });

    it("keeps the items from first after a shared prefix", () => {
        const first = [{ id: 1 }, { id: 2 }, { id: 3 }];
        const second = [{ id: 1 }, { id: 3 }];
        const subsequence = getLongestCommonSubsequence({
            first,
            second,
            equals: ({ left, right }) => left.id === right.id,
        });
        expect(subsequence).toEqual([{ id: 1 }, { id: 3 }]);
        expect(subsequence?.[0]).toBe(first[0]);
        expect(subsequence?.[1]).toBe(first[2]);
    });
});
