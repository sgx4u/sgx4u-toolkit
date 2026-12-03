import { describe, expect, it } from "vitest";
import { getPath } from "../get-path/get-path.js";
import { findPath } from "./find-path.js";
import type { FindPathArgumentsType } from "./find-path.type.js";

describe("findPath", () => {
    it("returns the first depth-first dot path", () => {
        expect(
            findPath({
                object: { a: 1, b: { a: 2 } },
                predicate: (value) => value === 1,
            }),
        ).toBe("a");
    });

    it("formats array indexes and nested keys", () => {
        expect(
            findPath({
                object: { items: [{ id: 1 }, { id: 2 }] },
                predicate: (value) => value === 2,
            }),
        ).toBe("items[1].id");
    });

    it("formats a JSON pointer", () => {
        expect(
            findPath({
                object: { user: { id: 1 } },
                pathStyle: "json-pointer",
                predicate: (value) => value === 1,
            }),
        ).toBe("/user/id");
    });

    it("uses a custom delimiter", () => {
        expect(
            findPath({
                object: { user: { id: 1 } },
                pathDelimiter: "/",
                predicate: (value) => value === 1,
            }),
        ).toBe("user/id");
    });

    it("returns an empty path when the root matches", () => {
        expect(
            findPath({
                object: { id: 1 },
                predicate: (value, path, object) =>
                    value === object && path.length === 0,
            }),
        ).toBe("");
    });

    it("returns undefined when nothing matches", () => {
        expect(
            findPath({
                object: { id: 1 },
                predicate: () => false,
            }),
        ).toBeUndefined();
    });

    it("does not walk into a class instance", () => {
        class Box {
            id = 1;
        }
        const seen: unknown[] = [];
        expect(
            findPath({
                object: { box: new Box() },
                predicate: (value) => {
                    seen.push(value);
                    return false;
                },
            }),
        ).toBeUndefined();
        expect(seen).toHaveLength(2);
    });

    it("does not loop on a cycle", () => {
        const box: { self?: object; id: number } = { id: 1 };
        box.self = box;
        expect(
            findPath({
                object: box,
                predicate: (value) => value === 1,
            }),
        ).toBe("id");
    });

    it("throws when predicate or pathStyle is invalid", () => {
        const findPathArguments = {
            object: {},
            predicate: 1,
        } as unknown as FindPathArgumentsType;
        expect(() => findPath(findPathArguments)).toThrow(TypeError);
        expect(() =>
            findPath({
                object: {},
                pathStyle: "nope" as "dot",
                predicate: () => false,
            }),
        ).toThrow(RangeError);
    });
});

describe("findPath traversal edges", () => {
    it("does not enter a cycle again and reports no match", () => {
        const object: Record<string, unknown> = { id: 1 };
        object.self = object;
        expect(
            findPath({ object, predicate: (value) => value === 2 }),
        ).toBeUndefined();
    });

    it("skips holes in sparse arrays", () => {
        const sparse: unknown[] = [];
        sparse[2] = "found";
        expect(
            findPath({
                object: sparse,
                predicate: (value) => value === "found",
            }),
        ).toBe("[2]");
    });

    it("returns undefined when an array has no match", () => {
        expect(
            findPath({ object: [1, 2], predicate: (value) => value === 3 }),
        ).toBeUndefined();
    });
});

describe("findPath with empty keys", () => {
    it("returns a path that getPath reads back for an empty key", () => {
        const object = { "": { "": 1 }, a: { "": 2 } };
        const first = findPath({ object, predicate: (value) => value === 1 });
        const second = findPath({ object, predicate: (value) => value === 2 });

        expect(first).toBe("[][]");
        expect(second).toBe("a[]");
        expect(getPath({ object, path: first ?? "" })).toBe(1);
        expect(getPath({ object, path: second ?? "" })).toBe(2);
    });
});
