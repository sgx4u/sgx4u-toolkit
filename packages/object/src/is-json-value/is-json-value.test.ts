import { describe, expect, it } from "vitest";
import { isJSONValue } from "./is-json-value.js";

/** A chain of `depth` diamonds ending in one leaf, and how often the leaf was read. */
function countedDiamonds(depth: number): {
    root: unknown;
    leafReads: () => number;
} {
    let reads = 0;
    const leaf = {
        get value(): number {
            reads += 1;
            return 1;
        },
    };
    let root: unknown = leaf;
    for (let level = 0; level < depth; level += 1) {
        root = { left: root, right: root };
    }

    return { root, leafReads: () => reads };
}

describe("isJSONValue", () => {
    it("accepts JSON data and rejects the rest", () => {
        const shared = { n: 1 };
        expect(isJSONValue(null)).toBe(true);
        expect(isJSONValue(true)).toBe(true);
        expect(isJSONValue("a")).toBe(true);
        expect(isJSONValue(1)).toBe(true);
        expect(isJSONValue({ a: [1, shared], b: shared })).toBe(true);
        expect(isJSONValue(Number.NaN)).toBe(false);
        expect(isJSONValue(Number.POSITIVE_INFINITY)).toBe(false);
        expect(isJSONValue(undefined)).toBe(false);
        expect(isJSONValue(() => 1)).toBe(false);
        expect(isJSONValue(1n)).toBe(false);
        expect(isJSONValue({ [Symbol("a")]: 1 })).toBe(false);
        const hole: unknown[] = [1, 2];
        delete hole[0];
        expect(isJSONValue(hole)).toBe(false);
        expect(isJSONValue({ missing: undefined })).toBe(false);
        const cycle: { self?: object } = {};
        cycle.self = cycle;
        expect(isJSONValue(cycle)).toBe(false);
        expect(isJSONValue(new Date())).toBe(false);
    });
});

describe("isJSONValue shared subgraphs", () => {
    it("walks a node shared by many paths once", () => {
        const { root, leafReads } = countedDiamonds(40);

        expect(isJSONValue(root)).toBe(true);
        expect(leafReads()).toBe(1);
    });

    it("rejects a shared node that holds a bad value on every path", () => {
        const shared = { bad: undefined };

        expect(isJSONValue({ left: shared, right: shared })).toBe(false);
    });

    it("rejects a cycle below a shared node", () => {
        const loop: { self?: unknown } = {};
        loop.self = loop;
        const shared = { loop };

        expect(isJSONValue({ left: shared, right: shared })).toBe(false);
    });
});
