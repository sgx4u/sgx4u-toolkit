import { afterEach, describe, expect, it } from "vitest";
import { defaultsDeep } from "./defaults-deep.js";
import type { DefaultsDeepArgumentsType } from "./defaults-deep.type.js";

afterEach(() => {
    Reflect.deleteProperty(Object.prototype, "polluted");
});

describe("defaultsDeep", () => {
    it("fills nested gaps and keeps present values", () => {
        expect(
            defaultsDeep({
                defaults: { a: 9, b: { c: 3, e: 4 }, f: 5 },
                object: { a: 1, b: { c: undefined, d: 2 } },
            }),
        ).toEqual({ a: 1, b: { c: 3, d: 2, e: 4 }, f: 5 });
    });

    it("keeps null, zero, and empty string", () => {
        expect(
            defaultsDeep({
                defaults: { a: 1, b: 1, c: 1 },
                object: { a: null, b: 0, c: "" },
            }),
        ).toEqual({ a: null, b: 0, c: "" });
    });

    it("applies a list of defaults from left to right", () => {
        expect(
            defaultsDeep({
                defaults: [{ a: { b: 1 } }, { a: { c: 2 }, d: 3 }],
                object: {},
            }),
        ).toEqual({ a: { b: 1, c: 2 }, d: 3 });
    });

    it("keeps a present array when arrayMerge is replace", () => {
        const items = [1];
        const object = { items };
        const result = defaultsDeep({
            defaults: { items: [2, 3] },
            object,
        }) as { items: number[] };

        expect(result).toEqual({ items: [1] });
        expect(result).not.toBe(object);
        expect(result.items).toBe(items);
        expect(object.items).toEqual([1]);
    });

    it("concats and index-fills arrays when asked", () => {
        expect(
            defaultsDeep({
                arrayMerge: "concat",
                defaults: { items: [2, 3] },
                object: { items: [1] },
            }),
        ).toEqual({ items: [1, 2, 3] });
        expect(
            defaultsDeep({
                arrayMerge: "index",
                defaults: { items: [{ b: 2 }, { c: 3 }] },
                object: { items: [{ a: 1 }] },
            }),
        ).toEqual({ items: [{ a: 1, b: 2 }, { c: 3 }] });
    });

    it("returns undefined for invalid input", () => {
        expect(
            defaultsDeep({ defaults: { a: 1 }, object: null }),
        ).toBeUndefined();
        expect(defaultsDeep({ defaults: 1, object: {} })).toBeUndefined();
        expect(
            defaultsDeep(null as unknown as DefaultsDeepArgumentsType),
        ).toBeUndefined();
    });

    it("throws RangeError for an unknown arrayMerge", () => {
        expect(() =>
            defaultsDeep({
                arrayMerge: "nope",
                defaults: {},
                object: {},
            } as unknown as DefaultsDeepArgumentsType),
        ).toThrow(RangeError);
    });

    it("preserves a cycle instead of overflowing the stack", () => {
        const object: { self?: unknown } = {};
        object.self = object;
        const defaults: { extra: number; self?: unknown } = { extra: 1 };
        defaults.self = defaults;

        const result = defaultsDeep({ defaults, object }) as {
            extra: number;
            self: unknown;
        };

        expect(result.extra).toBe(1);
        expect(result.self).toBe(result);
        expect(object.self).toBe(object);
        expect(defaults.self).toBe(defaults);
    });

    it("fills a nested object when only the source cycles", () => {
        const source: { name: string; self?: unknown } = { name: "a" };
        source.self = source;

        const result = defaultsDeep({
            defaults: source,
            object: { self: { extra: 1 } },
        }) as { name: string; self: { extra: number; name: string } };

        expect(result.name).toBe("a");
        expect(result.self.extra).toBe(1);
        expect(result.self.name).toBe("a");
        expect(source.self).toBe(source);
    });

    it("preserves an array cycle when arrayMerge is index", () => {
        const object: unknown[] = [{ keep: 1 }];
        object.push(object);
        const defaults: unknown[] = [{ extra: 2 }];
        defaults.push(defaults);

        const result = defaultsDeep({
            arrayMerge: "index",
            defaults,
            object,
        }) as [Record<string, number>, unknown];

        expect(result[0]).toEqual({ extra: 2, keep: 1 });
        expect(result[1]).toBe(result);
        expect(object[1]).toBe(object);
    });

    it("does not mutate inputs", () => {
        const object = { a: { b: 1 } };
        const source = { a: { c: 2 }, d: 3 };
        const beforeObject = structuredClone(object);
        const beforeSource = structuredClone(source);

        defaultsDeep({ defaults: source, object });
        expect(object).toEqual(beforeObject);
        expect(source).toEqual(beforeSource);
    });

    it("skips a JSON __proto__ payload", () => {
        const payload = jsonObject(
            '{"__proto__":{"polluted":true},"a":{"b":1}}',
        );
        const result = defaultsDeep({
            defaults: payload,
            object: {},
        }) as { a?: { b?: number }; polluted?: boolean };

        expect(result).toEqual({ a: { b: 1 } });
        expect(result.polluted).toBeFalsy();
        expectCleanPrototype();
    });

    it("returns a WeakMap or WeakSet target as-is because it cannot be copied", () => {
        const weakMap = new WeakMap();
        const weakSet = new WeakSet();

        expect(defaultsDeep({ defaults: { a: 1 }, object: weakMap })).toBe(
            weakMap,
        );
        expect(defaultsDeep({ defaults: { a: 1 }, object: weakSet })).toBe(
            weakSet,
        );
    });

    it("returns undefined when the target is a function", () => {
        const targetFunction = (): number => 1;
        expect(
            defaultsDeep({ defaults: { a: 1 }, object: targetFunction }),
        ).toBeUndefined();
    });
});

/** Parses a JSON object without using the `any` return of `JSON.parse`. */
function jsonObject(text: string): object {
    const value: unknown = JSON.parse(text);
    if (typeof value !== "object" || value === null) {
        throw new Error("expected a JSON object");
    }
    return value;
}

/** Asserts that prototype pollution did not land on `Object.prototype`. */
function expectCleanPrototype(): void {
    const carrier = {} as { polluted?: boolean };
    expect(carrier.polluted).toBeFalsy();
    expect(Object.hasOwn(Object.prototype, "polluted")).toBe(false);
}

describe("defaultsDeep sources and array shapes", () => {
    it("ignores a default that is not object-like", () => {
        expect(
            defaultsDeep({
                object: { a: 1 },
                defaults: [1, null, { b: 2 }] as never,
            }),
        ).toEqual({ a: 1, b: 2 });
    });

    it.each([
        {
            scenario: "an object filled from an array",
            object: { a: 1 },
            defaults: [[2]],
            expected: { a: 1 },
        },
        {
            scenario: "an array filled from an object",
            object: [1],
            defaults: [{ x: 1 }],
            expected: [1],
        },
    ])("keeps the object for $scenario", ({ object, defaults, expected }) => {
        expect(defaultsDeep({ object, defaults: defaults as never })).toEqual(
            expected,
        );
    });

    it("fills holes and undefined items when arrays merge by index", () => {
        expect(
            defaultsDeep({
                object: [undefined, 2],
                defaults: [[1, 1, 3]],
                arrayMerge: "index",
            }),
        ).toEqual([1, 2, 3]);
    });

    it("appends the default array when arrays are concatenated", () => {
        expect(
            defaultsDeep({
                object: [1],
                defaults: [[2]],
                arrayMerge: "concat",
            }),
        ).toEqual([1, 2]);
    });

    it("fills nested arrays inside arrays by index", () => {
        expect(
            defaultsDeep({
                object: { grid: [[undefined, 2]] },
                defaults: { grid: [[1, 5]] },
                arrayMerge: "index",
            }),
        ).toEqual({ grid: [[1, 2]] });
    });

    it("keeps target items that the defaults do not reach or that differ in type", () => {
        expect(
            defaultsDeep({
                object: { list: [1, 2, { a: 1 }] },
                defaults: { list: [9, [8], [7]] },
                arrayMerge: "index",
            }),
        ).toEqual({ list: [1, 2, { a: 1 }] });
    });

    it("leaves a gap where neither side has an item", () => {
        const sparse: unknown[] = [];
        sparse[0] = 1;
        sparse[2] = 3;
        const result = defaultsDeep({
            object: { list: [1] },
            defaults: { list: sparse },
            arrayMerge: "index",
        }) as { list: unknown[] };
        expect(result.list.length).toBe(3);
        expect(1 in result.list).toBe(false);
        expect(result.list[2]).toBe(3);
    });
});
