import { describe, expect, it } from "vitest";
import { mapEntries, mapSkip } from "./map-entries.js";

describe("mapEntries", () => {
    it("replaces entries and drops mapSkip", () => {
        expect(
            mapEntries({
                object: { a: 1, b: 2 },
                mapper: (key, value) =>
                    key === "a" ? mapSkip : [key.toUpperCase(), value],
            }),
        ).toEqual({ B: 2 });
    });

    it("maps nested objects before the parent mapper sees them", () => {
        const result = mapEntries({
            object: { box: { n: 1 }, items: [{ n: 2 }] },
            mapper: (key, value) => [key, value],
            deep: true,
        });

        expect(result).toEqual({ box: { n: 1 }, items: [{ n: 2 }] });
        expect(result?.box).not.toBeUndefined();
    });

    it("lets a later duplicate key win and skips a dangerous key", () => {
        expect(
            mapEntries({
                object: { a: 1, b: 2, c: 3 },
                mapper: (key, value) => {
                    if (key === "a") return ["__proto__", value];
                    return ["same", value];
                },
            }),
        ).toEqual({ same: 3 });
        expect(({} as { polluted?: unknown }).polluted).toBeUndefined();
    });

    it("throws when mapper returns neither a pair nor mapSkip", () => {
        expect(() =>
            mapEntries({
                object: { a: 1 },
                mapper: () => "nope" as unknown as readonly [string, unknown],
            }),
        ).toThrow(TypeError);
    });

    it("throws when mapper is not a function", () => {
        expect(() =>
            mapEntries({
                object: { a: 1 },
                mapper: 1 as unknown as () => readonly [string, unknown],
            }),
        ).toThrow(TypeError);
    });

    it("returns undefined for an array root", () => {
        expect(
            mapEntries({
                object: [],
                mapper: (key, value) => [key, value],
            }),
        ).toBeUndefined();
    });
});

describe("mapEntries argument and traversal edges", () => {
    it.each([
        { scenario: "a primitive", argument: 1 },
        { scenario: "null", argument: null },
        {
            scenario: "an options object without object",
            argument: { mapper: (): symbol => mapSkip },
        },
        {
            scenario: "an options object with an unknown key",
            argument: {
                object: {},
                mapper: (): symbol => mapSkip,
                extra: true,
            },
        },
    ])("returns undefined for $scenario", ({ argument }) => {
        expect(mapEntries(argument as never)).toBeUndefined();
    });

    it("maps a container that appears twice once and shares the result", () => {
        const shared = { x: 1 };
        const result = mapEntries({
            object: { first: shared, second: shared },
            mapper: (key, value) => [key, value],
            deep: true,
        }) as { first: unknown; second: unknown };
        expect(result.first).toBe(result.second);
        expect(result.first).not.toBe(shared);
    });

    it("keeps holes in arrays when deep", () => {
        const sparse: unknown[] = [];
        sparse[2] = { a: 1 };
        const result = mapEntries({
            object: { list: sparse },
            mapper: (key, value) => [key, value],
            deep: true,
        }) as { list: unknown[] };
        expect(result.list.length).toBe(3);
        expect(0 in result.list).toBe(false);
        expect(result.list[2]).toEqual({ a: 1 });
    });

    it.each([
        { scenario: "a number key", key: 5, expectedKey: "5" },
        {
            scenario: "a symbol key",
            key: Symbol("mapped"),
            expectedKey: undefined,
        },
    ])("accepts $scenario from the mapper", ({ key, expectedKey }) => {
        const result = mapEntries({
            object: { a: 1 },
            mapper: () => [key, "value"],
        }) as Record<PropertyKey, unknown>;
        expect(result[expectedKey ?? key]).toBe("value");
    });

    it("throws for a pair with a boolean key", () => {
        expect(() =>
            mapEntries({
                object: { a: 1 },
                mapper: (() => [true, 1]) as never,
            }),
        ).toThrow(TypeError);
    });

    it("throws for a one item array", () => {
        expect(() =>
            mapEntries({
                object: { a: 1 },
                mapper: (() => ["only"]) as never,
            }),
        ).toThrow(TypeError);
    });
});
