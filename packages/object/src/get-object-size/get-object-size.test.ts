import { describe, expect, it } from "vitest";
import { getObjectSize } from "./get-object-size.js";

describe("getObjectSize", () => {
    it("counts keys and nested keys once", () => {
        expect(getObjectSize({ a: { b: 1 }, c: 2 })).toBe(2);
        expect(
            getObjectSize({ object: { a: { b: 1 }, c: 2 }, deep: true }),
        ).toBe(3);
        expect(getObjectSize(null)).toBeUndefined();
        const cycle: { a: number; self?: object } = { a: 1 };
        cycle.self = cycle;
        expect(getObjectSize({ object: cycle, deep: true })).toBe(2);
        const symbol = Symbol("id");
        expect(
            getObjectSize({ object: { [symbol]: 1 }, includeSymbols: true }),
        ).toBe(1);
        expect(getObjectSize({ object: [1, { a: 1 }], deep: true })).toBe(3);
    });
});

describe("getObjectSize deep on non-plain containers", () => {
    it.each([
        { scenario: "a Map", object: new Map([["key", 1]]), expected: 0 },
        { scenario: "a Date", object: new Date(0), expected: 0 },
    ])("counts no keys inside $scenario", ({ object, expected }) => {
        expect(getObjectSize({ object, deep: true })).toBe(expected);
    });

    it("counts own keys of a class instance without entering it", () => {
        class Point {
            x = 1;
            y = { z: 2 };
        }
        expect(getObjectSize({ object: new Point(), deep: true })).toBe(2);
    });
});
