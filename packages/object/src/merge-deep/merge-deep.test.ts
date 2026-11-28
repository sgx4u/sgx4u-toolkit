import {
    array,
    assert,
    dictionary,
    integer,
    property,
    stringMatching,
} from "fast-check";
import { afterEach, describe, expect, it } from "vitest";
import { mergeDeep } from "./merge-deep.js";
import type { MergeDeepArgumentsType } from "./merge-deep.type.js";

afterEach(() => {
    Reflect.deleteProperty(Object.prototype, "polluted");
});

describe("mergeDeep", () => {
    it("merges plain objects from left to right", () => {
        expect(
            mergeDeep({
                objects: [
                    { a: 1, nested: { b: 1 } },
                    { nested: { c: 2 } },
                    { a: 3 },
                ],
            }),
        ).toEqual({ a: 3, nested: { b: 1, c: 2 } });
    });

    it.each([
        {
            scenario: "a later primitive replacing an earlier object",
            objects: [{ a: { b: 1 } }, { a: 5 }],
            expected: { a: 5 },
        },
        {
            scenario: "a later object replacing an earlier primitive",
            objects: [{ a: 5 }, { a: { b: 1 } }],
            expected: { a: { b: 1 } },
        },
        {
            scenario: "a later array replacing an earlier object",
            objects: [{ a: { b: 1 } }, { a: [1] }],
            expected: { a: [1] },
        },
        {
            scenario: "a later object replacing an earlier array",
            objects: [{ a: [1] }, { a: { b: 1 } }],
            expected: { a: { b: 1 } },
        },
        {
            scenario: "a later null replacing an earlier object",
            objects: [{ a: { b: 1 } }, { a: null }],
            expected: { a: null },
        },
        {
            scenario: "keys that exist only on one side",
            objects: [{ a: 1 }, { b: 2 }],
            expected: { a: 1, b: 2 },
        },
        {
            scenario: "a single object",
            objects: [{ a: { b: 1 } }],
            expected: { a: { b: 1 } },
        },
        {
            scenario: "primitives mixed between objects",
            objects: [{ a: 1 }, 5, { b: 2 }],
            expected: { a: 1, b: 2 },
        },
        {
            scenario: "three levels of nesting",
            objects: [{ a: { b: { c: 1, d: 1 } } }, { a: { b: { c: 2 } } }],
            expected: { a: { b: { c: 2, d: 1 } } },
        },
    ])("merges $scenario", ({ objects, expected }) => {
        expect(mergeDeep({ objects })).toEqual(expected);
    });

    it("replaces a Date and a Map by reference instead of merging their contents", () => {
        const laterDate = new Date(2);
        const laterMap = new Map([["k", 1]]);
        const merged = mergeDeep({
            objects: [
                { when: new Date(1), table: new Map([["x", 0]]) },
                { when: laterDate, table: laterMap },
            ],
        }) as { when: Date; table: Map<string, number> };

        expect(merged.when.getTime()).toBe(2);
        expect([...merged.table]).toEqual([["k", 1]]);
    });

    it("handles a cycle with each circular policy", () => {
        const source: { name: string; self?: unknown } = { name: "box" };
        source.self = source;

        expect(() =>
            mergeDeep({ objects: [{}, source], circular: "throw" }),
        ).toThrow(RangeError);

        const skipped = mergeDeep({
            objects: [{}, source],
            circular: "skip",
        }) as { name: string; self?: unknown };

        expect(skipped.name).toBe("box");
        expect(skipped.self).toEqual({ name: "box", self: undefined });

        const preserved = mergeDeep({
            objects: [{}, source],
            circular: "preserve",
        }) as { name: string; self?: unknown };

        expect(preserved.name).toBe("box");
        expect(preserved.self).toBeDefined();
    });

    it("applies arrayMerge to nested arrays", () => {
        const objects = [{ list: [1, 2] }, { list: [3] }];

        expect(mergeDeep({ objects })).toEqual({ list: [3] });
        expect(mergeDeep({ objects, arrayMerge: "concat" })).toEqual({
            list: [1, 2, 3],
        });
        expect(mergeDeep({ objects, arrayMerge: "index" })).toEqual({
            list: [3, 2],
        });
    });

    it("rejects or skips a __proto__ key according to prototypeKeys", () => {
        const payload: unknown = JSON.parse(
            '{"__proto__":{"polluted":true},"a":1}',
        );

        expect(() =>
            mergeDeep({ objects: [{}, payload], prototypeKeys: "throw" }),
        ).toThrow();
        expect(mergeDeep({ objects: [{}, payload] })).toEqual({ a: 1 });
        expect(({} as { polluted?: boolean }).polluted).toBeUndefined();
    });

    it("returns an empty object for an empty list or only primitives", () => {
        expect(mergeDeep({ objects: [] })).toEqual({});
        expect(mergeDeep({ objects: [1, "a", null] })).toEqual({});
    });

    it("returns undefined when objects is not an array", () => {
        expect(
            mergeDeep({ objects: {} as unknown as readonly unknown[] }),
        ).toBeUndefined();
        expect(
            mergeDeep(null as unknown as MergeDeepArgumentsType),
        ).toBeUndefined();
    });

    it("does not mutate inputs", () => {
        const left = { a: 1, nested: { b: 2 } };
        const right = { a: 3, nested: { c: 4 }, list: [1] };
        const beforeLeft = structuredClone(left);
        const beforeRight = structuredClone(right);

        expect(mergeDeep({ objects: [left, right] })).toEqual({
            a: 3,
            list: [1],
            nested: { b: 2, c: 4 },
        });
        expect(left).toEqual(beforeLeft);
        expect(right).toEqual(beforeRight);
    });

    it("passes arrayMerge through to the merge", () => {
        expect(
            mergeDeep({ objects: [[1], [2]], arrayMerge: "concat" }),
        ).toEqual([1, 2]);
        expect(
            mergeDeep({
                arrayMerge: "index",
                objects: [[{ a: 1, b: 1 }], [{ a: 2, c: 3 }, 4]],
            }),
        ).toEqual([{ a: 2, b: 1, c: 3 }, 4]);
        expect(mergeDeep({ objects: [[1, 2], [3]] })).toEqual([3]);
    });

    it("uses a customizer value and falls back when it returns undefined", () => {
        expect(
            mergeDeep({
                customizer: ({ key, sourceValue, targetValue }) => {
                    if (
                        key === "a" &&
                        typeof targetValue === "number" &&
                        typeof sourceValue === "number"
                    ) {
                        return targetValue + sourceValue;
                    }
                    return undefined;
                },
                objects: [
                    { a: 1, b: { c: 1 } },
                    { a: 2, b: { d: 2 } },
                ],
            }),
        ).toEqual({ a: 3, b: { c: 1, d: 2 } });
    });

    it("keeps a numeric customizer result of zero", () => {
        expect(
            mergeDeep({
                customizer: () => 0,
                objects: [{ a: 1 }, { a: 2 }],
            }),
        ).toEqual({ a: 0 });
    });

    it("throws TypeError when customizer is not a function", () => {
        expect(() =>
            mergeDeep({
                customizer: null,
                objects: [{}],
            } as unknown as MergeDeepArgumentsType),
        ).toThrow(TypeError);
    });

    it("throws RangeError for an unknown policy", () => {
        expect(() =>
            mergeDeep({
                arrayMerge: "nope",
                objects: [{}],
            } as unknown as MergeDeepArgumentsType),
        ).toThrow(RangeError);
        expect(() =>
            mergeDeep({
                objects: [{}],
                prototypeKeys: "nope",
            } as unknown as MergeDeepArgumentsType),
        ).toThrow(RangeError);
        expect(() =>
            mergeDeep({
                circular: "nope",
                objects: [{}],
            } as unknown as MergeDeepArgumentsType),
        ).toThrow(RangeError);
    });

    it("throws when circular is throw and the source cycles", () => {
        const box: { self?: object } = {};
        box.self = box;

        expect(() =>
            mergeDeep({ circular: "throw", objects: [{}, box] }),
        ).toThrow(RangeError);
        expect(box.self).toBe(box);
    });

    it("skips a JSON __proto__ payload", () => {
        const payload = jsonObject('{"__proto__":{"polluted":true},"a":1}');
        const merged = mergeDeep({ objects: [{}, payload] }) as {
            a?: number;
            polluted?: boolean;
        };

        expect(merged).toEqual({ a: 1 });
        expect(merged.polluted).toBeFalsy();
        expect(Object.getPrototypeOf(merged)).toBe(Object.prototype);
        expectCleanPrototype();
    });

    it("keeps a dangerous key as an own property when asked", () => {
        const payload = jsonObject('{"__proto__":{"polluted":true}}');
        const merged = mergeDeep({
            objects: [{}, payload],
            prototypeKeys: "keep",
        }) as { polluted?: boolean };

        expect(Object.hasOwn(merged, "__proto__")).toBe(true);
        expect(merged.polluted).toBeFalsy();
        expectCleanPrototype();
    });

    it("does not mutate generated plain objects", () => {
        const key = stringMatching(/^[a-z][a-z0-9]{0,7}$/);
        const plain = dictionary(key, integer({ min: -5, max: 5 }), {
            maxKeys: 4,
            noNullPrototype: true,
        });

        assert(
            property(array(plain, { maxLength: 4 }), (objects) => {
                const before = objects.map((item) => ({ ...item }));
                mergeDeep({ objects });
                expect(objects).toEqual(before);
            }),
        );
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

describe("mergeDeep shared references and cycles", () => {
    it.each(["preserve", "skip", "throw", "replace"] as const)(
        "merges a source shared by two siblings into each sibling when circular is %s",
        (circular) => {
            const shared = { x: 1 };
            expect(
                mergeDeep({
                    objects: [
                        { a: { y: 0 }, b: { y: 5 } },
                        { a: shared, b: shared },
                    ],
                    circular,
                }),
            ).toEqual({ a: { y: 0, x: 1 }, b: { y: 5, x: 1 } });
        },
    );

    function cyclicSource(): Record<string, unknown> {
        const source: Record<string, unknown> = { name: "box" };
        source.self = source;
        return source;
    }

    it("throws when a cycle meets a matching target", () => {
        expect(() =>
            mergeDeep({
                objects: [{ a: { self: {} } }, { a: cyclicSource() }],
                circular: "throw",
            }),
        ).toThrow(RangeError);
    });

    it("keeps the target at the repeat when circular is skip", () => {
        const result = mergeDeep({
            objects: [{ a: { self: { keep: true } } }, { a: cyclicSource() }],
            circular: "skip",
        }) as { a: { name: string; self: unknown } };
        expect(result.a.name).toBe("box");
        expect(result.a.self).toEqual({ keep: true });
    });

    it.each(["preserve", "replace"] as const)(
        "points the repeat at the merged ancestor when circular is %s",
        (circular) => {
            const result = mergeDeep({
                objects: [{ a: { self: {} } }, { a: cyclicSource() }],
                circular,
            }) as { a: { name: string; self: unknown } };
            expect(result.a.name).toBe("box");
            expect(result.a.self).toBe(result.a);
        },
    );

    it("skips holes in both arrays when arrayMerge is index", () => {
        const sparse: unknown[] = [];
        sparse[2] = 3;
        const result = mergeDeep({
            objects: [{ list: [1] }, { list: sparse }],
            arrayMerge: "index",
        }) as { list: unknown[] };
        expect(result.list.length).toBe(3);
        expect(result.list[0]).toBe(1);
        expect(1 in result.list).toBe(false);
        expect(result.list[2]).toBe(3);
    });
});
