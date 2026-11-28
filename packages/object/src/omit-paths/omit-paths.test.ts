import { afterEach, describe, expect, it } from "vitest";
import type { OmitPathsArgumentsType } from "./omit-paths.type.js";
import { omitPaths } from "./omit-paths.js";

function sparseTriple(): number[] {
    const values: number[] = [];
    values[0] = 1;
    values[2] = 3;
    return values;
}

afterEach(() => {
    delete (Object.prototype as { polluted?: unknown }).polluted;
});

describe("omitPaths", () => {
    it("removes a path and drops plain objects that become empty", () => {
        const sibling = { keep: true };
        const object = { a: { b: { c: 1 } }, d: 2, sibling };
        const result = omitPaths({ object, paths: ["a.b.c"] }) as {
            d: number;
            sibling: typeof sibling;
        };

        expect(result).toEqual({ d: 2, sibling });
        expect(result.sibling).toBe(sibling);
        expect(object.a.b.c).toBe(1);
    });

    it("keeps a parent that still has keys", () => {
        const result = omitPaths({
            object: { a: { b: 1, c: 2 } },
            paths: ["a.b"],
        });

        expect(result).toEqual({ a: { c: 2 } });
    });

    it("returns the same object when nothing is removed", () => {
        const object = { a: 1 };
        expect(omitPaths({ object, paths: ["missing", ""] })).toBe(object);
    });

    it("splices an array element and a plain object that became empty", () => {
        expect(omitPaths({ object: [1, 2, 3], paths: [0] })).toEqual([2, 3]);
        expect(
            omitPaths({ object: [{ a: 1 }, { b: 2 }], paths: ["0.a"] }),
        ).toEqual([{ b: 2 }]);
    });

    it("preserves a sparse hole that was not removed", () => {
        const source = sparseTriple();
        const removed = omitPaths({ object: source, paths: [2] }) as unknown[];

        expect(removed).toHaveLength(2);
        expect(removed[0]).toBe(1);
        expect(Object.hasOwn(removed, 1)).toBe(false);
        expect(Object.hasOwn(source, 1)).toBe(false);
        expect(source).toEqual(sparseTriple());
    });

    it("keeps an empty array", () => {
        expect(omitPaths({ object: { a: [] }, paths: ["missing"] })).toEqual({
            a: [],
        });
        const object = { a: [] };
        expect(omitPaths({ object, paths: ["a.0"] })).toBe(object);
    });

    it("returns undefined for invalid input", () => {
        expect(omitPaths({ object: null, paths: ["a"] })).toBeUndefined();
        expect(omitPaths({ object: 1, paths: ["a"] })).toBeUndefined();
        expect(
            omitPaths({
                object: { a: 1 },
                paths: "a" as unknown as OmitPathsArgumentsType["paths"],
            }),
        ).toBeUndefined();
    });

    it("throws when a path option is invalid", () => {
        expect(() =>
            omitPaths({
                object: { a: 1 },
                paths: ["a"],
                pathStyle: "bad",
            } as unknown as OmitPathsArgumentsType),
        ).toThrow(RangeError);
        expect(() =>
            omitPaths({
                object: { a: 1 },
                paths: ["a"],
                pathDelimiter: "",
            }),
        ).toThrow(RangeError);
    });

    it("edits an own __proto__ value without polluting Object.prototype", () => {
        const payload = JSON.parse(
            '{"__proto__": {"polluted": true, "safe": 1}, "ok": 2}',
        );
        const result = omitPaths({
            object: payload,
            paths: ["__proto__.polluted", "__proto__.polluted"],
        }) as Record<string, unknown>;

        expect(
            Object.getOwnPropertyDescriptor(result, "__proto__")?.value,
        ).toEqual({ safe: 1 });
        expect(result.ok).toBe(2);
        expect(({} as { polluted?: unknown }).polluted).toBeUndefined();
        omitPaths({ object: {}, paths: ["__proto__.polluted"] });
        expect(({} as { polluted?: unknown }).polluted).toBeUndefined();
    });
});

describe("omitPaths arrays, containers, and path lists", () => {
    it("returns the same object when every path is illegal", () => {
        const object = { a: 1 };
        expect(omitPaths({ object, paths: ["a..b", [true] as never] })).toBe(
            object,
        );
    });

    it("leaves a Map root unchanged", () => {
        const object = new Map([["a", 1]]);
        expect(omitPaths({ object, paths: ["a"] })).toBe(object);
    });

    it("removes several indexes without shifting the ones still waiting", () => {
        expect(omitPaths({ object: [10, 20, 30, 40], paths: [0, 2] })).toEqual([
            20, 40,
        ]);
    });

    it("ignores an index that is past the end", () => {
        const object = [1, 2];
        expect(omitPaths({ object, paths: [5] })).toBe(object);
    });

    it("ignores a nested path under a hole", () => {
        const object = sparseTriple();
        expect(omitPaths({ object, paths: ["1.a"] })).toBe(object);
    });

    it("copies the array when a nested element changes", () => {
        const object = [{ a: 1, b: 2 }, { c: 3 }];
        const result = omitPaths({ object, paths: ["0.a"] }) as unknown[];
        expect(result).toEqual([{ b: 2 }, { c: 3 }]);
        expect(result).not.toBe(object);
        expect(result[1]).toBe(object[1]);
    });

    it("splices out an element whose object becomes empty", () => {
        expect(
            omitPaths({ object: [{ a: 1 }, { b: 2 }], paths: ["0.a"] }),
        ).toEqual([{ b: 2 }]);
    });

    it("removes a named property from an array and keeps the others", () => {
        const object: unknown[] & { label?: string; note?: string } = [1, 2];
        object.label = "x";
        object.note = "y";
        const result = omitPaths({ object, paths: ["label"] }) as unknown[] & {
            label?: string;
            note?: string;
        };
        expect([...result]).toEqual([1, 2]);
        expect("label" in result).toBe(false);
        expect(result.note).toBe("y");
        expect(object.label).toBe("x");
    });

    it("keeps named properties when an index is removed", () => {
        const object: unknown[] & { label?: string } = [1, 2];
        object.label = "x";
        const result = omitPaths({ object, paths: [0] }) as unknown[] & {
            label?: string;
        };
        expect([...result]).toEqual([2]);
        expect(result.label).toBe("x");
    });

    it("edits inside a named property of an array", () => {
        const object: unknown[] & { meta?: { a: number; b: number } } = [1];
        object.meta = { a: 1, b: 2 };
        const result = omitPaths({ object, paths: ["meta.a"] }) as unknown[] & {
            meta?: { b: number };
        };
        expect(result.meta).toEqual({ b: 2 });
        expect(object.meta).toEqual({ a: 1, b: 2 });
    });
});

describe("omitPaths nested paths that remove nothing", () => {
    it("returns the same array when a nested path under an element does not exist", () => {
        const object = [{ a: 1 }];
        expect(omitPaths({ object, paths: ["0.missing"] })).toBe(object);
    });
});
