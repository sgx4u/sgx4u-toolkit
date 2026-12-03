import { afterEach, describe, expect, it } from "vitest";
import type { PickPathsArgumentsType } from "./pick-paths.type.js";
import { pickPaths } from "./pick-paths.js";

function sparseTriple(): number[] {
    const values: number[] = [];
    values[0] = 1;
    values[2] = 3;
    return values;
}

afterEach(() => {
    delete (Object.prototype as { polluted?: unknown }).polluted;
});

describe("pickPaths", () => {
    it("rebuilds an object that contains only the given paths", () => {
        const leaf = { n: 1 };
        const object = { a: { b: leaf, c: 2 }, d: 3 };
        const result = pickPaths({
            object,
            paths: ["a.b", "d", "missing"],
        }) as {
            a: { b: typeof leaf };
            d: number;
        };

        expect(result).toEqual({ a: { b: leaf }, d: 3 });
        expect(result.a.b).toBe(leaf);
        expect(object).toEqual({ a: { b: leaf, c: 2 }, d: 3 });
    });

    it("rebuilds an array when the root is an array", () => {
        const result = pickPaths({
            object: [{ name: "Ada" }, { name: "Grace" }],
            paths: ["1.name"],
        });

        expect(result).toEqual([undefined, { name: "Grace" }]);
    });

    it("does not copy a sparse hole", () => {
        const result = pickPaths({
            object: sparseTriple(),
            paths: [0, 1, 2],
        }) as unknown[];

        expect(result[0]).toBe(1);
        expect(Object.hasOwn(result, 1)).toBe(false);
        expect(result[2]).toBe(3);
        expect(result).toHaveLength(3);
    });

    it("returns an empty object when every path is missing or empty", () => {
        const object = { a: 1 };
        const result = pickPaths({ object, paths: ["", "missing", "a..b"] });

        expect(result).toEqual({});
        expect(result).not.toBe(object);
    });

    it("returns undefined when the object or the path list is invalid", () => {
        expect(pickPaths({ object: null, paths: ["a"] })).toBeUndefined();
        expect(pickPaths({ object: "ada", paths: ["a"] })).toBeUndefined();
        expect(
            pickPaths({
                object: { a: 1 },
                paths: "a" as unknown as PickPathsArgumentsType["paths"],
            }),
        ).toBeUndefined();
    });

    it("throws when pathStyle or pathDelimiter is invalid", () => {
        expect(() =>
            pickPaths({
                object: { a: 1 },
                paths: ["a"],
                pathStyle: "bad",
            } as unknown as PickPathsArgumentsType),
        ).toThrow(
            'pickPaths: expected "pathStyle" to be "dot" or "json-pointer", but received "bad".',
        );
        expect(() =>
            pickPaths({
                object: { a: 1 },
                paths: ["a"],
                pathDelimiter: "",
            }),
        ).toThrow(
            'pickPaths: expected "pathDelimiter" to be a non-empty string, but received "".',
        );
    });

    it("does not set Object.prototype from a __proto__ path or a JSON payload", () => {
        pickPaths({
            object: {},
            paths: ["__proto__.polluted"],
        });
        const payload = JSON.parse(
            '{"__proto__": {"polluted": true}, "ok": 1}',
        );
        const result = pickPaths({
            object: payload,
            paths: ["ok", "__proto__"],
        });

        expect(result).toEqual({ ok: 1 });
        expect(({} as { polluted?: unknown }).polluted).toBeUndefined();
    });
});

describe("pickPaths containers follow the input", () => {
    it("keeps an object whose key looks like an index as an object", () => {
        const object = { users: { "42": { name: "Ada", age: 36 } } };
        const result = pickPaths({ object, paths: ["users.42.name"] });

        expect(result).toEqual({ users: { "42": { name: "Ada" } } });
        expect(Array.isArray((result as typeof object).users)).toBe(false);
    });

    it("keeps an array as an array and leaves other indexes as holes", () => {
        const result = pickPaths({
            object: { list: [{ id: 1 }, { id: 2 }, { id: 3 }] },
            paths: ["list[2].id"],
        }) as { list: unknown[] };

        expect(Array.isArray(result.list)).toBe(true);
        expect(result.list.length).toBe(3);
        expect(Object.hasOwn(result.list, 0)).toBe(false);
        expect(result.list[2]).toEqual({ id: 3 });
    });

    it("builds one container for paths that share a parent", () => {
        const object = { a: { b: 1, c: 2, d: 3 } };
        const result = pickPaths({ object, paths: ["a.b", "a.c"] }) as {
            a: object;
        };

        expect(result).toEqual({ a: { b: 1, c: 2 } });
        expect(result.a).not.toBe(object.a);
    });

    it("keeps a value picked whole when a deeper path follows", () => {
        const object = { a: { b: 1, c: 2 } };
        const result = pickPaths({ object, paths: ["a", "a.b"] }) as {
            a: unknown;
        };

        expect(result.a).toBe(object.a);
        expect(object).toEqual({ a: { b: 1, c: 2 } });
    });

    it("replaces a partial copy when a shallower path follows", () => {
        const object = { a: { b: 1, c: 2 } };
        const result = pickPaths({ object, paths: ["a.b", "a"] }) as {
            a: unknown;
        };

        expect(result.a).toBe(object.a);
    });

    it("keeps a null-prototype container null-prototype", () => {
        const inner = Object.assign(Object.create(null) as object, {
            b: 1,
            c: 2,
        });
        const result = pickPaths({
            object: { a: inner },
            paths: ["a.b"],
        }) as { a: object };

        expect(Object.getPrototypeOf(result.a)).toBeNull();
        expect(result.a).toEqual(Object.assign(Object.create(null), { b: 1 }));
    });

    it("picks many paths from one object without copying it once per path", () => {
        const count = 12_000;
        const object = Object.fromEntries(
            Array.from({ length: count }, (_, index) => [
                `key${index}`,
                { value: index },
            ]),
        );
        const paths = Object.keys(object).map((key) => `${key}.value`);
        const result = pickPaths({ object, paths }) as Record<
            string,
            { value: number }
        >;

        expect(Object.keys(result)).toHaveLength(count);
        expect(result.key11999).toEqual({ value: 11_999 });
    });
});

describe("pickPaths named properties on arrays", () => {
    it("copies a non-index property of an array into a new array", () => {
        const tagged = Object.assign([1, 2], { tag: "x", other: "y" });
        const result = pickPaths({
            object: { list: tagged },
            paths: ["list.tag"],
        }) as { list: unknown[] & { tag?: string; other?: string } };

        expect(Array.isArray(result.list)).toBe(true);
        expect(result.list.tag).toBe("x");
        expect(result.list.other).toBeUndefined();
        expect(result.list).toHaveLength(0);
    });
});
