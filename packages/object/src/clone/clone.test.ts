import { describe, expect, it } from "vitest";
import { clone } from "./clone.js";

describe("clone", () => {
    it("returns primitives as-is", () => {
        expect(clone(1)).toBe(1);
        expect(clone("a")).toBe("a");
        expect(clone(null)).toBeNull();
        expect(clone(undefined)).toBeUndefined();
        const numberFunction = (): number => 1;
        expect(clone(numberFunction)).toBe(numberFunction);
    });

    it("copies one level and shares nested values", () => {
        const nested = { b: 1 };
        const source = { a: nested, list: [nested] };
        const result = clone(source);

        expect(result).toEqual(source);
        expect(result).not.toBe(source);
        expect(result.a).toBe(nested);
        expect(result.list).toBe(source.list);
        expect(source).toEqual({ a: nested, list: [nested] });
    });

    it("copies a map, a set, and an error as new instances", () => {
        const nested = { a: 1 };
        const map = new Map<string, { a: number }>([["key", nested]]);
        const copiedMap = clone(map);

        expect(copiedMap).toBeInstanceOf(Map);
        expect(copiedMap).not.toBe(map);
        expect(copiedMap.get("key")).toBe(nested);
        expect(map.get("key")).toBe(nested);

        const set = new Set<{ a: number }>([nested]);
        const copiedSet = clone(set);

        expect(copiedSet).toBeInstanceOf(Set);
        expect(copiedSet).not.toBe(set);
        expect([...copiedSet]).toEqual([nested]);

        const error = new TypeError("boom", { cause: nested });
        const described = error as TypeError & { code?: number };
        described.code = 7;
        const copiedError = clone(error) as TypeError & { code?: number };

        expect(copiedError).toBeInstanceOf(Error);
        expect(copiedError).not.toBe(error);
        expect(copiedError.name).toBe("TypeError");
        expect(copiedError.message).toBe("boom");
        expect(copiedError.cause).toBe(nested);
        expect(copiedError.code).toBe(7);
        expect(error.message).toBe("boom");
        expect(described.code).toBe(7);
    });

    it("copies a date and an array as new instances", () => {
        const date = new Date(0);
        const copied = clone(date);
        const nested = { a: 1 };
        const list = [1, nested];
        const copiedList = clone(list);

        expect(copied).toEqual(date);
        expect(copied).not.toBe(date);
        expect(copiedList).not.toBe(list);
        expect(copiedList[1]).toBe(nested);
    });

    it("copies an error that has no string stack and an enumerable cause", () => {
        const withoutStack = new Error("no stack");
        Object.defineProperty(withoutStack, "stack", {
            value: undefined,
            writable: true,
            configurable: true,
        });
        const copiedWithoutStack = clone(withoutStack);
        expect(copiedWithoutStack).not.toBe(withoutStack);
        expect(copiedWithoutStack.message).toBe("no stack");
        expect(copiedWithoutStack.stack).not.toBe(undefined);

        const cause = { reason: 1 };
        const enumerableCause = new Error("enum");
        Object.defineProperty(enumerableCause, "cause", {
            value: cause,
            enumerable: true,
            writable: true,
            configurable: true,
        });
        const copiedEnumerable = clone(enumerableCause);
        expect(copiedEnumerable.cause).toBe(cause);
        expect(
            Object.prototype.propertyIsEnumerable.call(
                copiedEnumerable,
                "cause",
            ),
        ).toBe(true);

        const plain = new Error("plain");
        const copiedPlain = clone(plain);
        expect(Object.hasOwn(copiedPlain, "cause")).toBe(false);
        expect(copiedPlain.stack).toBe(plain.stack);
    });
});
