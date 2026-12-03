import { afterEach, describe, expect, it } from "vitest";
import type { ApplyPathUpdatesArgumentsType } from "./apply-path-updates.type.js";
import { applyPathUpdates } from "./apply-path-updates.js";

function sparseTriple(): number[] {
    const values: number[] = [];
    values[0] = 1;
    values[2] = 3;
    return values;
}

afterEach(() => {
    delete (Object.prototype as { polluted?: unknown }).polluted;
});

describe("applyPathUpdates", () => {
    it("applies a record and an array from left to right", () => {
        expect(
            applyPathUpdates({
                object: { a: 1 },
                updates: { "b.c": 2, a: 3 },
            }),
        ).toEqual({ a: 3, b: { c: 2 } });

        const updates = [
            { path: "b", value: 2 },
            { path: ["c", 0], value: 3 },
        ];
        const object = { a: 1 };
        expect(applyPathUpdates({ object, updates })).toEqual({
            a: 1,
            b: 2,
            c: [3],
        });
        expect(updates).toEqual([
            { path: "b", value: 2 },
            { path: ["c", 0], value: 3 },
        ]);
        expect(object).toEqual({ a: 1 });
    });

    it("lets a later write replace an earlier one", () => {
        expect(
            applyPathUpdates({
                object: {},
                updates: { "a.b": 2, a: 1 },
            }),
        ).toEqual({ a: 1 });
    });

    it("returns the same object when there is nothing to write", () => {
        const object = { a: 1 };
        expect(applyPathUpdates({ object, updates: {} })).toBe(object);
        expect(applyPathUpdates({ object, updates: [] })).toBe(object);
        expect(
            applyPathUpdates({
                object,
                updates: [
                    { path: "a..b", value: 1 },
                    { value: 1 },
                ] as unknown as ApplyPathUpdatesArgumentsType["updates"],
            }),
        ).toBe(object);
    });

    it("replaces the root when a path is empty", () => {
        expect(
            applyPathUpdates({
                object: { a: 1 },
                updates: [{ path: "", value: { b: 2 } }],
            }),
        ).toEqual({ b: 2 });
    });

    it("returns undefined when the object or the updates are the wrong kind", () => {
        expect(applyPathUpdates({ object: null, updates: {} })).toBeUndefined();
        expect(
            applyPathUpdates({ object: "ada", updates: [] }),
        ).toBeUndefined();
        expect(
            applyPathUpdates({
                object: {},
                updates:
                    new Map() as unknown as ApplyPathUpdatesArgumentsType["updates"],
            }),
        ).toBeUndefined();
        expect(
            applyPathUpdates({
                object: {},
                updates:
                    null as unknown as ApplyPathUpdatesArgumentsType["updates"],
            }),
        ).toBeUndefined();
    });

    it("fills one sparse slot and leaves the input hole in place", () => {
        const sparse = sparseTriple();
        const result = applyPathUpdates({
            object: sparse,
            updates: { 1: 2 },
        }) as unknown[];

        expect(result).toEqual([1, 2, 3]);
        expect(Object.hasOwn(sparse, 1)).toBe(false);
    });

    it("throws for an unknown option or a rejected dangerous key", () => {
        expect(() =>
            applyPathUpdates({
                object: {},
                updates: {},
                prototypeKeys: "bad",
            } as unknown as ApplyPathUpdatesArgumentsType),
        ).toThrow(
            'applyPathUpdates: expected "prototypeKeys" to be "skip", "throw", or "keep", but received "bad".',
        );
        const object = {};
        expect(() =>
            applyPathUpdates({
                object,
                updates: { "__proto__.polluted": true },
                prototypeKeys: "throw",
            }),
        ).toThrow(RangeError);
        expect(object).toEqual({});
        expect(({} as { polluted?: unknown }).polluted).toBeUndefined();
    });

    it("does not pollute Object.prototype from a path or a JSON payload", () => {
        const payload = JSON.parse('{"__proto__.polluted": true, "ok": 1}');
        const result = applyPathUpdates({
            object: { a: 1 },
            updates: payload,
        }) as { a: number; ok?: number };

        expect(result.ok).toBe(1);
        expect(result.a).toBe(1);
        applyPathUpdates({
            object: {},
            updates: { "__proto__.polluted": true },
        });
        expect(({} as { polluted?: unknown }).polluted).toBeUndefined();
    });
});

describe("applyPathUpdates update entries", () => {
    it.each([
        { scenario: "a number", entry: 1 },
        { scenario: "null", entry: null },
        { scenario: "an object without a path", entry: { value: 9 } },
        {
            scenario: "an object with an object path",
            entry: { path: {}, value: 9 },
        },
        {
            scenario: "an object with null as the path",
            entry: { path: null, value: 9 },
        },
        {
            scenario: "an array path that holds a boolean",
            entry: { path: ["a", true], value: 9 },
        },
    ])("skips an entry that is $scenario", ({ entry }) => {
        const object = { a: 1 };
        expect(
            applyPathUpdates({
                object,
                updates: [entry] as never,
            }),
        ).toBe(object);
    });

    it("applies an array path of strings and numbers and a number path", () => {
        expect(
            applyPathUpdates({
                object: { a: [0, 0] },
                updates: [
                    { path: ["a", 1], value: 5 },
                    { path: 0, value: "root" },
                ],
            }),
        ).toEqual({ a: [0, 5], 0: "root" });
    });

    it("treats an entry without a value as undefined", () => {
        expect(
            applyPathUpdates({
                object: { a: 1 },
                updates: [{ path: "a" }] as never,
            }),
        ).toEqual({ a: undefined });
    });

    it("skips a string path that cannot be parsed and applies the next entry", () => {
        expect(
            applyPathUpdates({
                object: { a: 1 },
                updates: [
                    { path: "a..b", value: 9 },
                    { path: "a", value: 2 },
                ],
            }),
        ).toEqual({ a: 2 });
    });
});

describe("applyPathUpdates batches", () => {
    it("copies a shared parent once and leaves the input alone", () => {
        const object = { a: { b: 1, c: 2 }, z: { keep: true } };
        const result = applyPathUpdates({
            object,
            updates: { "a.b": 10, "a.c": 20, "a.d": 30 },
        }) as typeof object & { a: { d: number } };

        expect(result).toEqual({
            a: { b: 10, c: 20, d: 30 },
            z: { keep: true },
        });
        expect(result.a).not.toBe(object.a);
        expect(result.z).toBe(object.z);
        expect(object).toEqual({ a: { b: 1, c: 2 }, z: { keep: true } });
    });

    it("does not edit an inserted value when a later update goes inside it", () => {
        const inserted = { y: 0 };
        const result = applyPathUpdates({
            object: {},
            updates: [
                { path: "x", value: inserted },
                { path: "x.y", value: 1 },
            ],
        }) as { x: { y: number } };

        expect(result.x).toEqual({ y: 1 });
        expect(inserted).toEqual({ y: 0 });
    });

    it("does not edit the input array when several indexes change", () => {
        const list = [1, 2, 3];
        const object = { list };
        const result = applyPathUpdates({
            object,
            updates: { "list[0]": 10, "list[2]": 30 },
        }) as { list: number[] };

        expect(result.list).toEqual([10, 2, 30]);
        expect(list).toEqual([1, 2, 3]);
    });

    it("applies many updates to one object without copying it once per update", () => {
        const count = 12_000;
        const object = Object.fromEntries(
            Array.from({ length: count }, (_, index) => [
                `key${index}`,
                { value: index },
            ]),
        );
        const updates = Object.fromEntries(
            Object.keys(object).map((key) => [`${key}.value`, -1]),
        );
        const result = applyPathUpdates({ object, updates }) as typeof object;

        expect(result.key0).toEqual({ value: -1 });
        expect(result.key11999).toEqual({ value: -1 });
        expect(object.key0).toEqual({ value: 0 });
    });
});

describe("applyPathUpdates named properties on arrays", () => {
    it("writes several named properties onto one copy of an array", () => {
        const list = Object.assign([1], { first: "a" });
        const object = { list };
        const result = applyPathUpdates({
            object,
            updates: { "list.first": "b", "list.second": "c" },
        }) as { list: number[] & { first?: string; second?: string } };

        expect(result.list.first).toBe("b");
        expect(result.list.second).toBe("c");
        expect(result.list).not.toBe(list);
        expect(list.first).toBe("a");
        expect(Object.hasOwn(list, "second")).toBe(false);
    });
});
