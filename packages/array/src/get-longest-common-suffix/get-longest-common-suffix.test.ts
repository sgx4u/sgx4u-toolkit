import { describe, expect, it } from "vitest";
import { getLongestCommonSuffix } from "./get-longest-common-suffix.js";

describe("getLongestCommonSuffix", () => {
    it("returns the shared trailing items in forward order", () => {
        const first = Object.freeze([1, 2, 3]);
        const second = Object.freeze([9, 2, 3]);
        const suffix = getLongestCommonSuffix({ first, second });
        expect(suffix).toEqual([2, 3]);
        expect(suffix).not.toBe(first);
        expect(first).toEqual([1, 2, 3]);
    });

    it("returns undefined when either side is not an array", () => {
        expect(
            getLongestCommonSuffix({ first: "no", second: [1] } as never),
        ).toBeUndefined();
    });

    it("returns an empty array when the last items differ", () => {
        expect(
            getLongestCommonSuffix({ first: [1, 2], second: [1, 9] }),
        ).toEqual([]);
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

describe("getLongestCommonSuffix with a custom equals", () => {
    it("matches case-insensitively with a custom equals", () => {
        expect(
            getLongestCommonSuffix({
                first: ["x", "B", "c"],
                second: ["y", "b", "C"],
                equals: caseInsensitiveEquals,
            }),
        ).toEqual(["B", "c"]);
        expect(
            getLongestCommonSuffix({
                first: ["x", "B", "c"],
                second: ["y", "b", "C"],
            }),
        ).toEqual([]);
    });
});

describe("getLongestCommonSuffix with a missing arguments object", () => {
    it.each([
        { scenario: "null", input: null },
        { scenario: "undefined", input: undefined },
        { scenario: "a number", input: 5 },
    ])("returns undefined for $scenario", ({ input }) => {
        expect(getLongestCommonSuffix(input as never)).toBeUndefined();
    });
});
