import { describe, expect, it } from "vitest";
import { findValue } from "./find-value.js";
import type { FindValueArgumentsType } from "./find-value.type.js";

describe("findValue", () => {
    it("returns the first matching value", () => {
        expect(
            findValue({
                object: { user: { id: 1 } },
                predicate: (value) => value === 1,
            }),
        ).toBe(1);
    });

    it("returns the root when it matches", () => {
        const object = { id: 1 };
        expect(
            findValue({
                object,
                predicate: (value) => value === object,
            }),
        ).toBe(object);
    });

    it("stops when the match is undefined", () => {
        let calls = 0;
        const found = findValue({
            object: { a: undefined, b: 1 },
            predicate: (_value, path) => {
                calls += 1;
                return path.length === 1 && path[0] === "a";
            },
        });
        expect(found).toBeUndefined();
        expect(calls).toBe(2);
    });

    it("searches array elements", () => {
        expect(
            findValue({
                object: [1, 2, 3],
                predicate: (value) => value === 2,
            }),
        ).toBe(2);
    });

    it("returns undefined when nothing matches", () => {
        expect(
            findValue({
                object: { id: 1 },
                predicate: () => false,
            }),
        ).toBeUndefined();
    });

    it("throws when predicate is not a function", () => {
        const findValueArguments = {
            object: {},
            predicate: false,
        } as unknown as FindValueArgumentsType;
        expect(() => findValue(findValueArguments)).toThrow(TypeError);
    });
});

describe("findValue traversal edges", () => {
    it("does not enter a cycle again and reports no match", () => {
        const object: Record<string, unknown> = { id: 1 };
        object.self = object;
        expect(
            findValue({ object, predicate: (value) => value === 2 }),
        ).toBeUndefined();
    });

    it("does not enter objects that are not plain or arrays", () => {
        expect(
            findValue({
                object: { map: new Map([["key", "inner"]]) },
                predicate: (value) => value === "inner",
            }),
        ).toBeUndefined();
    });

    it("skips holes in sparse arrays", () => {
        const sparse: unknown[] = [];
        sparse[2] = "found";
        expect(
            findValue({
                object: sparse,
                predicate: (value) => value === "found",
            }),
        ).toBe("found");
    });

    it("returns undefined when an array has no match", () => {
        expect(
            findValue({ object: [1, 2], predicate: (value) => value === 3 }),
        ).toBeUndefined();
    });
});

describe("findValue accessors", () => {
    it("reads a property with only a setter as undefined", () => {
        const object = {
            set only(_value: number) {},
        };
        const seen: unknown[] = [];
        findValue({
            object,
            predicate: (value, path) => {
                if (path.length === 1) seen.push(value);
                return false;
            },
        });
        expect(seen).toEqual([undefined]);
    });
});
