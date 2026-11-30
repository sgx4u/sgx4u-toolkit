import { describe, expect, it } from "vitest";
import { diffObjects } from "../diff-objects/diff-objects.js";
import { revertObjectPatch } from "../revert-object-patch/revert-object-patch.js";
import { valuesAreEqual } from "../utils/equal.util.js";
import { applyObjectPatch } from "./apply-object-patch.js";

/**
 * `[1, empty, value]`. The hole is a missing index, not a stored `undefined`.
 */
function arrayWithHole(last: number): unknown[] {
    const value: unknown[] = [];
    value.length = 3;
    value[0] = 1;
    value[2] = last;
    return value;
}

const equalOptions = {
    includeNonEnumerable: false,
    includeSymbols: false,
} as const;

function roundTrip(first: unknown, second: unknown): void {
    const patch = diffObjects({ first: first, second: second });
    const applied = applyObjectPatch({ object: first, patch });
    const reverted = revertObjectPatch({ object: second, patch });
    expect(
        valuesAreEqual({ first: applied, second, options: equalOptions }),
    ).toBe(true);
    expect(
        valuesAreEqual({
            first: reverted,
            second: first,
            options: equalOptions,
        }),
    ).toBe(true);
}

describe("applyObjectPatch", () => {
    it("round-trips a nested object", () => {
        const shared = { id: 1 };
        const first = {
            items: [1, 2, 3],
            meta: { keep: shared, n: 1 },
        };
        const second = {
            items: [1, 9, 3, 4],
            meta: { extra: true, n: 2 },
        };
        roundTrip(first, second);
        const patch = diffObjects({ first: first, second: second });
        const applied = applyObjectPatch({ object: first, patch }) as {
            meta: { keep?: unknown };
        };
        expect(applied.meta.keep).toBeUndefined();
        expect(first.meta.keep).toBe(shared);
        expect(first.items).toEqual([1, 2, 3]);
    });

    it("round-trips a cycle when a property changes", () => {
        const first: { self?: unknown; x: number } = { x: 1 };
        first.self = first;
        const second: { self?: unknown; x: number } = { x: 2 };
        second.self = second;

        roundTrip(first, second);
        const applied = applyObjectPatch({
            object: first,
            patch: diffObjects({ first, second }),
        }) as { self: unknown; x: number };

        expect(applied.self).toBe(applied);
        expect(applied.x).toBe(2);
        expect(first.self).toBe(first);
        expect(first.x).toBe(1);
    });

    it("round-trips a nested cycle when a child property changes", () => {
        const first: { child?: { n: number; up?: unknown }; x: number } = {
            x: 1,
        };
        first.child = { n: 1, up: first };
        const second: { child?: { n: number; up?: unknown }; x: number } = {
            x: 2,
        };
        second.child = { n: 2, up: second };

        roundTrip(first, second);
        const applied = applyObjectPatch({
            object: first,
            patch: diffObjects({ first, second }),
        }) as { child: { up: unknown } };

        expect(applied.child.up).toBe(applied);
        expect(first.child.up).toBe(first);
    });

    it("round-trips an array hole beside a changed index", () => {
        const first = arrayWithHole(3);
        const second = arrayWithHole(4);

        roundTrip(first, second);
        const applied = applyObjectPatch({
            object: first,
            patch: diffObjects({ first, second }),
        }) as unknown[];

        expect(applied).toHaveLength(3);
        expect(applied[0]).toBe(1);
        expect(Object.hasOwn(applied, 1)).toBe(false);
        expect(applied[2]).toBe(4);
        expect(Object.hasOwn(first, 1)).toBe(false);
        expect(first[2]).toBe(3);
    });

    it("round-trips an array insertion and an array deletion", () => {
        roundTrip([1, 2, 3], [1, 9, 3, 4]);
        roundTrip([1, 2, 3, 4], [1, 8, 3]);
        roundTrip(["a", "b", "c", "d"], ["a", "x", "c"]);
    });

    it("returns the same reference for an unchanged patch", () => {
        const object = { id: 1 };
        expect(applyObjectPatch({ object, patch: { kind: "unchanged" } })).toBe(
            object,
        );
    });

    it("returns the new root for added and changed patches", () => {
        expect(
            applyObjectPatch({
                object: 1,
                patch: { kind: "added", value: 2 },
            }),
        ).toBe(2);
        expect(
            applyObjectPatch({
                object: 1,
                patch: { kind: "changed", from: 1, to: "next" },
            }),
        ).toBe("next");
    });

    it("returns undefined when the root is removed", () => {
        expect(
            applyObjectPatch({
                object: { id: 1 },
                patch: { kind: "removed", value: { id: 1 } },
            }),
        ).toBeUndefined();
    });

    it("inserts an added array index and omits a removed one", () => {
        expect(
            applyObjectPatch({
                object: [1, 3],
                patch: {
                    kind: "array",
                    items: [{ index: 1, diff: { kind: "added", value: 2 } }],
                },
            }),
        ).toEqual([1, 2, 3]);
        expect(
            applyObjectPatch({
                object: [1, 2, 3],
                patch: {
                    kind: "array",
                    items: [{ index: 1, diff: { kind: "removed", value: 2 } }],
                },
            }),
        ).toEqual([1, 3]);
    });

    it("returns undefined for an invalid patch", () => {
        expect(
            applyObjectPatch({ object: {}, patch: { kind: "nope" } }),
        ).toBeUndefined();
        expect(applyObjectPatch({ object: {}, patch: null })).toBeUndefined();
        expect(
            applyObjectPatch({
                object: {},
                patch: { kind: "object", properties: { a: { kind: "added" } } },
            }),
        ).toBeUndefined();
        expect(
            applyObjectPatch({
                object: [],
                patch: {
                    kind: "array",
                    items: [{ index: -1, diff: { kind: "unchanged" } }],
                },
            }),
        ).toBeUndefined();
    });

    it("rebinding a cycle keeps an enumerable symbol pointing at the copy", () => {
        const self = Symbol("self");
        const first: Record<PropertyKey, unknown> = { x: 1 };
        first[self] = first;
        const second: Record<PropertyKey, unknown> = { x: 2 };
        second[self] = second;

        const applied = applyObjectPatch({
            object: first,
            patch: diffObjects({ first, includeSymbols: true, second }),
        }) as Record<PropertyKey, unknown>;

        expect(applied).not.toBe(first);
        expect(applied.x).toBe(2);
        expect(applied[self]).toBe(applied);
        expect(first[self]).toBe(first);
        expect(first.x).toBe(1);
    });
});

describe("applyObjectPatch validation and nested diffs", () => {
    it("accepts one diff object used under two keys", () => {
        const shared = { kind: "changed", from: 1, to: 2 } as const;
        expect(
            applyObjectPatch({
                object: { a: 1, b: 1 },
                patch: { kind: "object", properties: { a: shared, b: shared } },
            }),
        ).toEqual({ a: 2, b: 2 });
    });

    it("rejects a patch that contains itself", () => {
        const properties: Record<string, unknown> = {};
        const patch = { kind: "object", properties };
        properties.self = patch;
        expect(
            applyObjectPatch({ object: {}, patch: patch as never }),
        ).toBeUndefined();
    });

    it.each([
        {
            scenario: "properties that are null",
            patch: { kind: "object", properties: null },
        },
        {
            scenario: "properties that are an array",
            patch: { kind: "object", properties: [] },
        },
        {
            scenario: "items that are not an array",
            patch: { kind: "array", items: {} },
        },
        {
            scenario: "an item that is a number",
            patch: { kind: "array", items: [1] },
        },
        {
            scenario: "an item with a negative index",
            patch: {
                kind: "array",
                items: [{ index: -1, diff: { kind: "unchanged" } }],
            },
        },
        {
            scenario: "an item with a fractional index",
            patch: {
                kind: "array",
                items: [{ index: 0.5, diff: { kind: "unchanged" } }],
            },
        },
        {
            scenario: "an item with a string index",
            patch: {
                kind: "array",
                items: [{ index: "0", diff: { kind: "unchanged" } }],
            },
        },
        {
            scenario: "an item whose diff is invalid",
            patch: {
                kind: "array",
                items: [{ index: 0, diff: { kind: "nope" } }],
            },
        },
        { scenario: "an unknown kind", patch: { kind: "nope" } },
        { scenario: "an added diff without a value", patch: { kind: "added" } },
        {
            scenario: "a changed diff without to",
            patch: { kind: "changed", from: 1 },
        },
        { scenario: "a primitive", patch: 1 },
    ])("returns undefined for a patch with $scenario", ({ patch }) => {
        expect(
            applyObjectPatch({ object: {}, patch: patch as never }),
        ).toBeUndefined();
    });

    it("ignores an unchanged property diff", () => {
        expect(
            applyObjectPatch({
                object: { a: 1 },
                patch: {
                    kind: "object",
                    properties: { a: { kind: "unchanged" } },
                },
            }),
        ).toEqual({ a: 1 });
    });

    it("applies a nested object diff to a missing key as if the value were empty", () => {
        expect(
            applyObjectPatch({
                object: {},
                patch: {
                    kind: "object",
                    properties: {
                        child: {
                            kind: "object",
                            properties: { id: { kind: "added", value: 1 } },
                        },
                    },
                },
            }),
        ).toEqual({ child: { id: 1 } });
    });

    it("applies an object diff to a non-plain value as if it were empty", () => {
        expect(
            applyObjectPatch({
                object: 5,
                patch: {
                    kind: "object",
                    properties: { id: { kind: "added", value: 1 } },
                },
            }),
        ).toEqual({ id: 1 });
    });

    it("applies an array diff to a non-array value as if it were empty", () => {
        expect(
            applyObjectPatch({
                object: "text",
                patch: {
                    kind: "array",
                    items: [{ index: 0, diff: { kind: "added", value: 1 } }],
                },
            }),
        ).toEqual([1]);
    });

    it("keeps nothing for an unchanged item past the end of the array", () => {
        expect(
            applyObjectPatch({
                object: [1],
                patch: {
                    kind: "array",
                    items: [{ index: 2, diff: { kind: "unchanged" } }],
                },
            }),
        ).toEqual([1]);
    });

    it("applies a nested diff inside an array item", () => {
        const patch = diffObjects({
            first: [{ a: 1 }, { b: 2 }],
            second: [{ a: 2 }, { b: 2 }],
        });
        expect(
            applyObjectPatch({ object: [{ a: 1 }, { b: 2 }], patch }),
        ).toEqual([{ a: 2 }, { b: 2 }]);
    });

    it("applies a nested diff to a missing array item as if it were empty", () => {
        expect(
            applyObjectPatch({
                object: [],
                patch: {
                    kind: "array",
                    items: [
                        {
                            index: 0,
                            diff: {
                                kind: "object",
                                properties: { id: { kind: "added", value: 1 } },
                            },
                        },
                    ],
                },
            }),
        ).toEqual([{ id: 1 }]);
    });

    it("keeps enumerable symbol values and drops hidden and accessor symbols", () => {
        const visible = Symbol("visible");
        const hidden = Symbol("hidden");
        const accessor = Symbol("accessor");
        const object: Record<PropertyKey, unknown> = {
            a: 1,
            [visible]: "kept",
        };
        Object.defineProperty(object, hidden, {
            value: "hidden",
            enumerable: false,
        });
        Object.defineProperty(object, accessor, {
            get: () => "x",
            enumerable: true,
        });
        const result = applyObjectPatch({
            object,
            patch: {
                kind: "object",
                properties: { a: { kind: "changed", from: 1, to: 2 } },
            },
        }) as Record<PropertyKey, unknown>;
        expect(result.a).toBe(2);
        expect(result[visible]).toBe("kept");
        expect(Object.hasOwn(result, hidden)).toBe(false);
        expect(Object.hasOwn(result, accessor)).toBe(false);
    });
});
