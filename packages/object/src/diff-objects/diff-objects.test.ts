import { describe, expect, it } from "vitest";
import { valuesAreEqual } from "../utils/equal.util.js";
import { diffObjects } from "./diff-objects.js";

const equalOptions = {
    includeNonEnumerable: false,
    includeSymbols: false,
} as const;

describe("diffObjects", () => {
    it("returns unchanged for equal values", () => {
        expect(diffObjects({ first: { a: 1 }, second: { a: 1 } })).toEqual({
            kind: "unchanged",
        });
        expect(diffObjects({ first: Number.NaN, second: Number.NaN })).toEqual({
            kind: "unchanged",
        });
        expect(diffObjects({ first: [1, 2], second: [1, 2] })).toEqual({
            kind: "unchanged",
        });
    });

    it("diffs added, removed, and changed object keys", () => {
        expect(
            diffObjects({
                first: { id: 1, city: "Paris" },
                second: { id: 2, name: "Ada" },
            }),
        ).toEqual({
            kind: "object",
            properties: {
                city: { kind: "removed", value: "Paris" },
                id: { kind: "changed", from: 1, to: 2 },
                name: { kind: "added", value: "Ada" },
            },
        });
    });

    it("nests object diffs", () => {
        const diff = diffObjects({
            first: { user: { name: "Ada", city: "Paris" } },
            second: { user: { name: "Ada", city: "Lyon" } },
        });
        expect(diff).toEqual({
            kind: "object",
            properties: {
                user: {
                    kind: "object",
                    properties: {
                        city: { kind: "changed", from: "Paris", to: "Lyon" },
                    },
                },
            },
        });
    });

    it("diffs arrays by index, including a longer tail", () => {
        expect(diffObjects({ first: [1, 2, 3], second: [1, 9, 3, 4] })).toEqual(
            {
                kind: "array",
                items: [
                    { index: 1, diff: { kind: "changed", from: 2, to: 9 } },
                    { index: 3, diff: { kind: "added", value: 4 } },
                ],
            },
        );
    });

    it("reports removed indexes for a shorter array", () => {
        expect(diffObjects({ first: [1, 2, 3, 4], second: [1, 8, 3] })).toEqual(
            {
                kind: "array",
                items: [
                    { index: 1, diff: { kind: "changed", from: 2, to: 8 } },
                    { index: 3, diff: { kind: "removed", value: 4 } },
                ],
            },
        );
    });

    it("reports a type change", () => {
        expect(diffObjects({ first: { a: 1 }, second: [1] })).toEqual({
            kind: "changed",
            from: { a: 1 },
            to: [1],
        });
        expect(diffObjects({ first: 1, second: "1" })).toEqual({
            kind: "changed",
            from: 1,
            to: "1",
        });
    });

    it("ignores symbol keys unless includeSymbols is set", () => {
        const marker = Symbol("id");
        const first = { a: 1, [marker]: 1 };
        const second = { a: 1, [marker]: 2 };
        expect(diffObjects({ first: first, second: second })).toEqual({
            kind: "unchanged",
        });
        expect(diffObjects({ first, includeSymbols: true, second }).kind).toBe(
            "changed",
        );
    });

    it("does not loop on a cycle", () => {
        const first: { n: number; self?: object } = { n: 1 };
        const second: { n: number; self?: object } = { n: 2 };
        first.self = first;
        second.self = second;
        const diff = diffObjects({ first: first, second: second });
        expect(diff).toEqual({
            kind: "object",
            properties: {
                n: { kind: "changed", from: 1, to: 2 },
            },
        });
        expect(valuesAreEqual({ first, second, options: equalOptions })).toBe(
            false,
        );
    });
});

describe("diffObjects symbols, shapes, and unstable reads", () => {
    it("diffs arrays of equal length index by index", () => {
        expect(diffObjects({ first: [1, 2], second: [1, 3] })).toEqual({
            kind: "array",
            items: [{ index: 1, diff: { kind: "changed", from: 2, to: 3 } }],
        });
    });

    it.each([
        { scenario: "an object and a number", first: { a: 1 }, second: 1 },
        { scenario: "an object and null", first: { a: 1 }, second: null },
        { scenario: "null and an object", first: null, second: { a: 1 } },
        { scenario: "an object and an array", first: { a: 1 }, second: [1] },
    ])("reports a change for $scenario", ({ first, second }) => {
        expect(diffObjects({ first, second })).toEqual({
            kind: "changed",
            from: first,
            to: second,
        });
    });

    describe("with includeSymbols", () => {
        const sharedSymbol = Symbol("shared");
        const otherSymbol = Symbol("other");

        it.each([
            {
                scenario: "objects whose symbol counts differ",
                first: { a: 1, [sharedSymbol]: 1 },
                second: { a: 1 },
            },
            {
                scenario: "objects with different symbols",
                first: { a: 1, [sharedSymbol]: 1 },
                second: { a: 1, [otherSymbol]: 1 },
            },
            {
                scenario: "objects whose symbol values differ",
                first: { a: 1, [sharedSymbol]: 1 },
                second: { a: 1, [sharedSymbol]: 2 },
            },
        ])("reports one change for $scenario", ({ first, second }) => {
            expect(
                diffObjects({ first, second, includeSymbols: true }),
            ).toEqual({ kind: "changed", from: first, to: second });
        });

        it("reports one change for arrays whose symbol properties differ", () => {
            const first: unknown[] = [1];
            Object.defineProperty(first, sharedSymbol, {
                value: 1,
                enumerable: true,
            });
            const second = [1];
            expect(
                diffObjects({ first, second, includeSymbols: true }),
            ).toEqual({ kind: "changed", from: first, to: second });
        });

        it("diffs by key when the symbols match, and ignores hidden symbols", () => {
            const first: Record<PropertyKey, unknown> = {
                a: 1,
                [sharedSymbol]: 1,
            };
            Object.defineProperty(first, otherSymbol, {
                value: "hidden",
                enumerable: false,
            });
            const second: Record<PropertyKey, unknown> = {
                a: 2,
                [sharedSymbol]: 1,
            };
            expect(
                diffObjects({ first, second, includeSymbols: true }),
            ).toEqual({
                kind: "object",
                properties: { a: { kind: "changed", from: 1, to: 2 } },
            });
        });
    });

    it("reports one change when an unstable getter hides the difference on the second read", () => {
        let reads = 0;
        const first = {
            get a(): number {
                reads += 1;
                return reads - 1;
            },
        };
        const second = { a: 1 };
        expect(diffObjects({ first, second })).toEqual({
            kind: "changed",
            from: first,
            to: second,
        });
    });
});

describe("diffObjects arrays with only non-index differences", () => {
    it("reports one change when equal-length arrays differ only by an extra property", () => {
        const first = [1];
        Object.assign(first, { extra: true });
        const second = [1];
        expect(diffObjects({ first, second })).toEqual({
            kind: "changed",
            from: first,
            to: second,
        });
    });
});
