import {
    assert,
    dictionary,
    integer,
    oneof,
    property,
    stringMatching,
} from "fast-check";
import { afterEach, describe, expect, it } from "vitest";
import { isEqual } from "../is-equal/is-equal.js";
import { cloneDeep } from "./clone-deep.js";
import type { CloneDeepArgumentsType } from "./clone-deep.type.js";

afterEach(() => {
    Reflect.deleteProperty(Object.prototype, "polluted");
});

describe("cloneDeep", () => {
    it("copies nested values and keeps the source", () => {
        const source = { a: { b: 1 }, list: [1, { c: 2 }] };
        const cloned = cloneDeep(source) as typeof source;

        expect(cloned).toEqual(source);
        expect(cloned).not.toBe(source);
        expect(cloned.a).not.toBe(source.a);
        expect(cloned.list[1]).not.toBe(source.list[1]);
        expect(source).toEqual({ a: { b: 1 }, list: [1, { c: 2 }] });
    });

    it("preserves a cycle, deep-equal and not the same reference", () => {
        const box: { name: string; self?: object } = { name: "box" };
        box.self = box;
        const cloned = cloneDeep(box) as { name: string; self?: object };

        expect(cloned).not.toBe(box);
        expect(cloned.name).toBe("box");
        expect(cloned.self).toBe(cloned);
        expect(cloned.self).not.toBe(box);
        expect(isEqual({ first: cloned, second: box })).toBe(true);
    });

    it("reads an options object and clones a lookalike that has an extra key", () => {
        expect(cloneDeep({ value: { a: 1 } })).toEqual({ a: 1 });
        expect(cloneDeep({ circular: "preserve", value: 1 })).toBe(1);

        const shape = { circular: "preserve", extra: true, value: 1 };
        const cloned = cloneDeep(shape) as typeof shape;

        expect(cloned).toEqual(shape);
        expect(cloned).not.toBe(shape);
    });

    it("throws RangeError for an unknown policy or a rejected cycle", () => {
        const box: { self?: object } = {};
        box.self = box;

        expect(() =>
            cloneDeep({
                circular: "nope",
                value: {},
            } as unknown as CloneDeepArgumentsType),
        ).toThrow(RangeError);
        expect(() =>
            cloneDeep({
                prototypes: "nope",
                value: {},
            } as unknown as CloneDeepArgumentsType),
        ).toThrow(RangeError);
        expect(() => cloneDeep({ value: box, circular: "throw" })).toThrow(
            RangeError,
        );
    });

    it("strips a class prototype unless prototypes is keep", () => {
        const source = new Box(1);
        const stripped = cloneDeep(source) as { id?: number };
        const kept = cloneDeep({
            prototypes: "keep",
            value: source,
        });

        expect(stripped).toEqual({ id: 1 });
        expect(Object.getPrototypeOf(stripped)).toBe(Object.prototype);
        expect(Object.getPrototypeOf(kept)).toBe(Box.prototype);
        expect(kept).not.toBe(source);
    });

    it.each([
        { scenario: "a date", value: new Date(1234) },
        { scenario: "a regular expression", value: /ab+c/gi },
        {
            scenario: "an array buffer",
            value: new Uint8Array([1, 2, 3]).buffer,
        },
        { scenario: "a typed array", value: new Float64Array([1.5, 2.5]) },
        {
            scenario: "a data view",
            value: new DataView(new Uint8Array([4, 5, 6]).buffer),
        },
        { scenario: "a URL", value: new URL("https://example.com/a?b=1") },
        { scenario: "URLSearchParams", value: new URLSearchParams("a=1&b=2") },
        {
            scenario: "a map with object values",
            value: new Map([["a", { b: 1 }]]),
        },
        { scenario: "a set with object members", value: new Set([{ a: 1 }]) },
        {
            scenario: "an error with a cause",
            value: new Error("boom", { cause: { code: 1 } }),
        },
    ])("copies $scenario into an equal, separate instance", ({ value }) => {
        const cloned = cloneDeep(value);

        expect(cloned).not.toBe(value);
        expect(cloned).toBeInstanceOf(value.constructor);
        expect(isEqual({ first: cloned, second: value })).toBe(true);
    });

    it("copies the nested values of maps, sets and error causes", () => {
        const inner = { a: 1 };
        const map = cloneDeep(new Map([["key", inner]])) as Map<string, object>;
        const set = cloneDeep(new Set([inner])) as Set<object>;
        const error = cloneDeep(new Error("boom", { cause: inner })) as Error;

        expect(map.get("key")).not.toBe(inner);
        expect([...set][0]).not.toBe(inner);
        expect(error.cause).not.toBe(inner);
        expect(error.cause).toEqual(inner);
        expect(error.message).toBe("boom");
    });

    it("keeps the error name, stack and extra own properties", () => {
        const source = Object.assign(new TypeError("bad"), { code: "E_BAD" });
        const cloned = cloneDeep(source) as TypeError & { code: string };

        expect(cloned.name).toBe("TypeError");
        expect(cloned.stack).toBe(source.stack);
        expect(cloned.code).toBe("E_BAD");
    });

    it("does not make the name or cause of a cloned error enumerable", () => {
        const source = new TypeError("bad", { cause: "root" });
        const cloned = cloneDeep(source) as TypeError;

        expect(Object.keys(cloned)).toEqual([]);
        expect(cloned.cause).toBe("root");
        expect(cloned.name).toBe("TypeError");
    });

    it("copies the bytes of a typed array instead of sharing the buffer", () => {
        const source = new Uint8Array([1, 2, 3]);
        const cloned = cloneDeep(source) as Uint8Array;

        cloned[0] = 9;

        expect(source[0]).toBe(1);
    });

    it("keeps array holes and a null prototype", () => {
        const sparse: unknown[] = [1];
        sparse.length = 3;
        sparse[2] = 3;
        const nullPrototype = Object.assign(Object.create(null), { a: 1 });
        const clonedSparse = cloneDeep(sparse) as unknown[];
        const clonedNullPrototype = cloneDeep(nullPrototype) as object;

        expect(1 in clonedSparse).toBe(false);
        expect(clonedSparse).toHaveLength(3);
        expect(Object.getPrototypeOf(clonedNullPrototype)).toBeNull();
        expect(clonedNullPrototype).toEqual({ a: 1 });
    });

    it("returns weak collections and functions by reference", () => {
        const weakMap = new WeakMap();
        const weakSet = new WeakSet();
        const functionValue = (): number => 1;

        expect(cloneDeep(weakMap)).toBe(weakMap);
        expect(cloneDeep(weakSet)).toBe(weakSet);
        expect(cloneDeep(functionValue)).toBe(functionValue);
    });

    it("reuses one clone for a value that appears twice", () => {
        const shared = { a: 1 };
        const cloned = cloneDeep({ first: shared, second: shared }) as {
            first: object;
            second: object;
        };

        expect(cloned.first).toBe(cloned.second);
        expect(cloned.first).not.toBe(shared);
    });

    it.each([
        { circular: "preserve" as const, expected: "self" },
        { circular: "skip" as const, expected: undefined },
        { circular: "replace" as const, expected: "marker" },
    ])("handles a cycle with circular $circular", ({ circular, expected }) => {
        const source: { name: string; self?: object } = { name: "box" };
        source.self = source;

        const cloned = cloneDeep({ value: source, circular }) as {
            name: string;
            self?: unknown;
        };

        expect(cloned.name).toBe("box");

        if (expected === "self") expect(cloned.self).toBe(cloned);
        else if (expected === undefined) expect(cloned.self).toBeUndefined();
        else {
            expect(cloned.self).not.toBe(cloned);
            expect(cloned.self).not.toBe(source);
            expect(cloned.self).toBeDefined();
        }
    });

    it("applies prototypeKeys to a __proto__ key", () => {
        const payload = jsonObject('{"__proto__":{"polluted":true},"a":1}');

        expect(() =>
            cloneDeep({ value: payload, prototypeKeys: "throw" }),
        ).toThrow();

        const kept = cloneDeep({
            value: payload,
            prototypeKeys: "keep",
        }) as { a: number };

        expect(kept.a).toBe(1);
        expectCleanPrototype();
    });

    it("drops a JSON __proto__ key", () => {
        const payload = jsonObject('{"__proto__":{"polluted":true},"a":1}');
        const cloned = cloneDeep(payload) as { a?: number; polluted?: boolean };

        expect(cloned).toEqual({ a: 1 });
        expect(Object.hasOwn(cloned, "__proto__")).toBe(false);
        expect(cloned.polluted).toBeFalsy();
        expectCleanPrototype();
    });

    it("returns a deep-equal plain object that is a new reference", () => {
        const key = stringMatching(/^[a-z][a-z0-9]{0,7}$/).filter(
            (candidate) => candidate !== "value" && candidate !== "circular",
        );
        const leaf = integer({ min: -20, max: 20 });
        const plain = dictionary(
            key,
            oneof(
                leaf,
                dictionary(key, leaf, { maxKeys: 2, noNullPrototype: true }),
            ),
            { maxKeys: 3, noNullPrototype: true },
        );

        assert(
            property(plain, (value) => {
                const cloned = cloneDeep(value);
                expect(cloned).toEqual(value);
                expect(cloned).not.toBe(value);
            }),
        );
    });
});

/** A class instance used to show prototype policies. */
class Box {
    public id: number;

    public constructor(id: number) {
        this.id = id;
    }
}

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

describe("cloneDeep unusual values", () => {
    it("returns a typed array as-is when its constructor is not a function", () => {
        const source = new Uint8Array([1, 2]);
        Object.defineProperty(source, "constructor", { value: undefined });
        expect(cloneDeep(source)).toBe(source);
    });

    it("copies an error whose stack is not a string and keeps the new error stack", () => {
        const source = new Error("boom");
        Object.defineProperty(source, "stack", { value: undefined });
        const cloned = cloneDeep(source) as Error;
        expect(cloned).toBeInstanceOf(Error);
        expect(cloned.message).toBe("boom");
        expect(typeof cloned.stack).toBe("string");
    });

    it("clones a value stored under a symbol Map key", () => {
        const key = Symbol("key");
        const source = new Map([[key, { a: 1 }]]);
        const cloned = cloneDeep(source) as Map<symbol, { a: number }>;
        expect(cloned.get(key)).toEqual({ a: 1 });
        expect(cloned.get(key)).not.toBe(source.get(key));
    });
});
