import { describe, expect, it } from "vitest";
import { isShallowEqual } from "./is-shallow-equal.js";
import type { IsShallowEqualArgumentsType } from "./is-shallow-equal.type.js";

describe("isShallowEqual", () => {
    it("compares one level and nested objects by reference", () => {
        const nested = { b: 1 };

        expect(isShallowEqual({ first: { a: 1 }, second: { a: 1 } })).toBe(
            true,
        );
        expect(
            isShallowEqual({ first: { a: nested }, second: { a: nested } }),
        ).toBe(true);
        expect(
            isShallowEqual({
                first: { a: { b: 1 } },
                second: { a: { b: 1 } },
            }),
        ).toBe(false);
    });

    it("treats NaN as equal and compares symbol keys only when asked", () => {
        const id = Symbol("id");

        expect(isShallowEqual({ first: Number.NaN, second: Number.NaN })).toBe(
            true,
        );
        expect(isShallowEqual({ first: 0, second: -0 })).toBe(true);
        expect(
            isShallowEqual({
                first: { [id]: 1, a: 1 },
                second: { [id]: 2, a: 1 },
            }),
        ).toBe(true);
        expect(
            isShallowEqual({
                first: { [id]: 1, a: 1 },
                includeSymbols: true,
                second: { [id]: 2, a: 1 },
            }),
        ).toBe(false);
    });

    it.each([
        {
            scenario: "dates with the same time",
            first: new Date(5),
            second: new Date(5),
            expected: true,
        },
        {
            scenario: "dates with different times",
            first: new Date(5),
            second: new Date(6),
            expected: false,
        },
        {
            scenario: "regular expressions with the same source and flags",
            first: /a/g,
            second: /a/g,
            expected: true,
        },
        {
            scenario: "regular expressions with different flags",
            first: /a/g,
            second: /a/i,
            expected: false,
        },
        {
            scenario: "array buffers with the same bytes",
            first: new Uint8Array([1, 2]).buffer,
            second: new Uint8Array([1, 2]).buffer,
            expected: true,
        },
        {
            scenario: "array buffers with different bytes",
            first: new Uint8Array([1, 2]).buffer,
            second: new Uint8Array([1, 3]).buffer,
            expected: false,
        },
        {
            scenario: "typed arrays with the same values",
            first: new Uint16Array([1, 2]),
            second: new Uint16Array([1, 2]),
            expected: true,
        },
        {
            scenario: "typed arrays with different values",
            first: new Uint16Array([1, 2]),
            second: new Uint16Array([1, 3]),
            expected: false,
        },
        {
            scenario: "maps with the same entries",
            first: new Map([["a", 1]]),
            second: new Map([["a", 1]]),
            expected: true,
        },
        {
            scenario: "maps with different values",
            first: new Map([["a", 1]]),
            second: new Map([["a", 2]]),
            expected: false,
        },
        {
            scenario: "maps with different sizes",
            first: new Map([["a", 1]]),
            second: new Map(),
            expected: false,
        },
        {
            scenario: "maps whose object values are different references",
            first: new Map([["a", { b: 1 }]]),
            second: new Map([["a", { b: 1 }]]),
            expected: false,
        },
        {
            scenario: "sets with the same members in another order",
            first: new Set([1, 2]),
            second: new Set([2, 1]),
            expected: true,
        },
        {
            scenario: "sets with different members",
            first: new Set([1, 2]),
            second: new Set([1, 3]),
            expected: false,
        },
        {
            scenario: "a date and a regular expression",
            first: new Date(0),
            second: /a/,
            expected: false,
        },
        {
            scenario: "arrays with the same items",
            first: [1, 2, 3],
            second: [1, 2, 3],
            expected: true,
        },
        {
            scenario: "arrays with different lengths",
            first: [1, 2],
            second: [1, 2, 3],
            expected: false,
        },
        {
            scenario: "objects with different keys",
            first: { a: 1 },
            second: { b: 1 },
            expected: false,
        },
        {
            scenario: "two empty objects",
            first: {},
            second: {},
            expected: true,
        },
        {
            scenario: "data views over the same bytes",
            first: new DataView(new Uint8Array([1, 2]).buffer),
            second: new DataView(new Uint8Array([1, 2]).buffer),
            expected: true,
        },
        {
            scenario: "data views over different bytes",
            first: new DataView(new Uint8Array([1, 2]).buffer),
            second: new DataView(new Uint8Array([1, 9]).buffer),
            expected: false,
        },
        {
            scenario: "urls with the same href",
            first: new URL("https://example.com/a"),
            second: new URL("https://example.com/a"),
            expected: true,
        },
        {
            scenario: "urls with different hrefs",
            first: new URL("https://example.com/a"),
            second: new URL("https://example.com/b"),
            expected: false,
        },
        {
            scenario: "url search params with the same entries",
            first: new URLSearchParams("a=1&b=2"),
            second: new URLSearchParams("a=1&b=2"),
            expected: true,
        },
        {
            scenario: "url search params with different entries",
            first: new URLSearchParams("a=1"),
            second: new URLSearchParams("a=2"),
            expected: false,
        },
        {
            scenario: "boxed numbers with the same value",
            first: Object(1),
            second: Object(1),
            expected: true,
        },
        {
            scenario: "boxed numbers with different values",
            first: Object(1),
            second: Object(2),
            expected: false,
        },
    ])("compares $scenario", ({ first, second, expected }) => {
        expect(isShallowEqual({ first, second })).toBe(expected);
        expect(isShallowEqual({ first: second, second: first })).toBe(expected);
    });

    it("returns false for a non-object argument and does not throw", () => {
        expect(
            isShallowEqual(null as unknown as IsShallowEqualArgumentsType),
        ).toBe(false);
        expect(
            isShallowEqual({
                first: { a: 1 },
                includeSymbols: "yes" as unknown as boolean,
                second: { a: 1 },
            }),
        ).toBe(true);
    });
});

describe("isShallowEqual non-objects and typed arrays", () => {
    it.each([
        { scenario: "an object and a number", first: {}, second: 1 },
        { scenario: "a number and an object", first: 1, second: {} },
        { scenario: "null and an object", first: null, second: {} },
        {
            scenario: "typed arrays of different lengths",
            first: new Uint8Array([1]),
            second: new Uint8Array([1, 2]),
        },
    ])("returns false for $scenario", ({ first, second }) => {
        expect(isShallowEqual({ first, second })).toBe(false);
    });
});
