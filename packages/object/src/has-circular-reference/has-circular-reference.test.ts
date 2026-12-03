import { describe, expect, it } from "vitest";
import { hasCircularReference } from "./has-circular-reference.js";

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

describe("hasCircularReference", () => {
    it("finds ancestor cycles and ignores shared references", () => {
        expect(hasCircularReference(1)).toBe(false);
        expect(hasCircularReference(null)).toBe(false);
        const shared = { n: 1 };
        expect(hasCircularReference({ a: shared, b: shared })).toBe(false);
        const cycle: { self?: object } = {};
        cycle.self = cycle;
        expect(hasCircularReference(cycle)).toBe(true);
        const items: unknown[] = [];
        items.push(items);
        expect(hasCircularReference(items)).toBe(true);
        const map = new Map();
        map.set("self", map);
        expect(hasCircularReference(map)).toBe(true);
        const set = new Set();
        set.add(set);
        expect(hasCircularReference(set)).toBe(true);
        const error = new Error("boom", { cause: null });
        error.cause = error;
        expect(hasCircularReference(error)).toBe(true);
    });
});

describe("hasCircularReference containers without readable children", () => {
    it.each([
        { scenario: "a typed array", value: new Uint8Array(2) },
        { scenario: "an array buffer", value: new ArrayBuffer(2) },
        { scenario: "a data view", value: new DataView(new ArrayBuffer(2)) },
        { scenario: "a WeakMap", value: new WeakMap() },
        { scenario: "a WeakSet", value: new WeakSet() },
    ])("finds no cycle in $scenario", ({ value }) => {
        expect(hasCircularReference({ value })).toBe(false);
    });

    it.each([
        {
            scenario: "an enumerable cause",
            build: () =>
                Object.assign(new Error("loop"), {
                    cause: undefined as unknown,
                }),
        },
        {
            scenario: "a hidden cause",
            build: () => new Error("loop", { cause: undefined }),
        },
    ])("finds a cycle through $scenario", ({ build }) => {
        const error = build();
        (error as { cause?: unknown }).cause = error;
        expect(hasCircularReference(error)).toBe(true);
    });
});

describe("hasCircularReference sparse arrays", () => {
    it("skips holes and still finds a cycle in a later element", () => {
        const sparse: unknown[] = [];
        sparse[2] = sparse;
        expect(hasCircularReference(sparse)).toBe(true);
    });
});

describe("hasCircularReference shared subgraphs", () => {
    it("walks a node shared by many paths once", () => {
        const { root, leafReads } = countedDiamonds(40);

        expect(hasCircularReference(root)).toBe(false);
        expect(leafReads()).toBe(1);
    });

    it("still finds a cycle below a shared node", () => {
        const loop: { self?: unknown } = {};
        loop.self = loop;
        const shared = { loop };

        expect(hasCircularReference({ left: shared, right: shared })).toBe(
            true,
        );
    });

    it("does not report a node as a cycle after finishing it under another parent", () => {
        const shared = { leaf: 1 };

        expect(
            hasCircularReference({ a: { shared }, b: { shared }, c: shared }),
        ).toBe(false);
    });
});
