import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { isEqual } from "./is-equal.js";
import type { IsEqualArgumentsType } from "./is-equal.type.js";

/**
 * `[1, empty, 3]`. The hole is a missing index, not a stored `undefined`.
 */
function arrayWithHole(): unknown[] {
    const value: unknown[] = [];
    value.length = 3;
    value[0] = 1;
    value[2] = 3;
    return value;
}

describe("isEqual", () => {
    it("treats NaN as equal and +0 as equal to -0", () => {
        expect(isEqual({ first: Number.NaN, second: Number.NaN })).toBe(true);
        expect(isEqual({ first: 0, second: -0 })).toBe(true);
        expect(
            isEqual({
                first: { a: Number.NaN, b: 0 },
                second: { a: Number.NaN, b: -0 },
            }),
        ).toBe(true);
    });

    it("compares the wrapped value of a boxed primitive", () => {
        const withExtra = Object(1) as number & { extra: boolean };
        withExtra.extra = true;
        const differentExtra = Object(1) as number & { extra: boolean };
        differentExtra.extra = false;

        expect(isEqual({ first: Object(1), second: Object(1) })).toBe(true);
        expect(isEqual({ first: Object(1), second: Object(2) })).toBe(false);
        expect(isEqual({ first: Object("a"), second: Object("a") })).toBe(true);
        expect(isEqual({ first: Object(true), second: Object(false) })).toBe(
            false,
        );
        expect(isEqual({ first: Object(1n), second: Object(1n) })).toBe(true);
        expect(isEqual({ first: withExtra, second: differentExtra })).toBe(
            false,
        );
    });

    it("treats invalid dates as equal", () => {
        expect(
            isEqual({
                first: new Date(Number.NaN),
                second: new Date(Number.NaN),
            }),
        ).toBe(true);
        expect(
            isEqual({
                first: new Date(0),
                second: new Date(1),
            }),
        ).toBe(false);
    });

    it("distinguishes sparse arrays from arrays that store undefined", () => {
        const sparse = arrayWithHole();
        const matching = arrayWithHole();
        const dense = [1, undefined, 3];
        const longer = arrayWithHole();
        longer[3] = 4;

        expect(isEqual({ first: sparse, second: matching })).toBe(true);
        expect(isEqual({ first: sparse, second: dense })).toBe(false);
        expect(isEqual({ first: sparse, second: longer })).toBe(false);
    });

    it("compares symbol keys only when includeSymbols is true", () => {
        const id = Symbol("id");
        const left = { [id]: 1, name: "a" };
        const right = { [id]: 2, name: "a" };
        const without = { name: "a" };

        expect(isEqual({ first: left, second: right })).toBe(true);
        expect(isEqual({ first: left, second: without })).toBe(true);
        expect(
            isEqual({ first: left, includeSymbols: true, second: right }),
        ).toBe(false);
        expect(
            isEqual({
                first: left,
                includeSymbols: true,
                second: { [id]: 1, name: "a" },
            }),
        ).toBe(true);
    });

    it("compares non-enumerable keys only when asked", () => {
        const left = {};
        const right = {};
        Object.defineProperty(left, "hidden", { value: 1 });
        Object.defineProperty(right, "hidden", { value: 2 });

        expect(isEqual({ first: left, second: right })).toBe(true);
        expect(
            isEqual({
                first: left,
                includeNonEnumerable: true,
                second: right,
            }),
        ).toBe(false);
    });

    it("tolerates cycles and ignores circular, including throw and unknown", () => {
        const left: { self?: object; n: number } = { n: 1 };
        const right: { self?: object; n: number } = { n: 1 };
        left.self = left;
        right.self = right;

        expect(isEqual({ first: left, second: right })).toBe(true);
        expect(isEqual({ circular: "throw", first: left, second: right })).toBe(
            true,
        );
        expect(
            isEqual({
                circular: "nope",
                first: left,
                second: right,
            }),
        ).toBe(true);
        expect(isEqual({ first: left, second: { n: 1, self: { n: 1 } } })).toBe(
            false,
        );
    });

    it.each([
        {
            scenario: "regular expressions with the same source and flags",
            first: /a+/gi,
            second: /a+/gi,
            expected: true,
        },
        {
            scenario: "regular expressions with different flags",
            first: /a+/g,
            second: /a+/i,
            expected: false,
        },
        {
            scenario: "regular expressions with different sources",
            first: /a+/,
            second: /b+/,
            expected: false,
        },
        {
            scenario: "URLs with the same href",
            first: new URL("https://example.com/a?b=1"),
            second: new URL("https://example.com/a?b=1"),
            expected: true,
        },
        {
            scenario: "URLs with different hrefs",
            first: new URL("https://example.com/a"),
            second: new URL("https://example.com/b"),
            expected: false,
        },
        {
            scenario: "URLSearchParams with the same entries",
            first: new URLSearchParams("a=1&b=2"),
            second: new URLSearchParams("a=1&b=2"),
            expected: true,
        },
        {
            scenario: "URLSearchParams with different entries",
            first: new URLSearchParams("a=1"),
            second: new URLSearchParams("a=2"),
            expected: false,
        },
        {
            scenario: "maps with the same entries in the same order",
            first: new Map([["a", 1]]),
            second: new Map([["a", 1]]),
            expected: true,
        },
        {
            scenario: "maps with a different value for one key",
            first: new Map([["a", 1]]),
            second: new Map([["a", 2]]),
            expected: false,
        },
        {
            scenario: "maps with different sizes",
            first: new Map([["a", 1]]),
            second: new Map([
                ["a", 1],
                ["b", 2],
            ]),
            expected: false,
        },
        {
            scenario: "maps whose object values are deeply equal",
            first: new Map([["a", { nested: [1, 2] }]]),
            second: new Map([["a", { nested: [1, 2] }]]),
            expected: true,
        },
        {
            scenario: "maps with the same symbol key",
            first: new Map([[Symbol.for("equal-key"), 1]]),
            second: new Map([[Symbol.for("equal-key"), 1]]),
            expected: true,
        },
        {
            scenario: "maps with the same symbol key and a different value",
            first: new Map([[Symbol.for("equal-key"), 1]]),
            second: new Map([[Symbol.for("equal-key"), 2]]),
            expected: false,
        },
        {
            scenario: "maps with a number key",
            first: new Map([[1, "a"]]),
            second: new Map([[1, "a"]]),
            expected: true,
        },
        {
            scenario: "maps with deeply equal object keys",
            first: new Map([[{ id: 1 }, "a"]]),
            second: new Map([[{ id: 1 }, "a"]]),
            expected: true,
        },
        {
            scenario: "maps with different object keys",
            first: new Map([[{ id: 1 }, "a"]]),
            second: new Map([[{ id: 2 }, "a"]]),
            expected: false,
        },
        {
            scenario: "sets with the same members",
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
            scenario: "sets with different sizes",
            first: new Set([1]),
            second: new Set([1, 2]),
            expected: false,
        },
        {
            scenario: "sets whose object members are deeply equal",
            first: new Set([{ a: 1 }]),
            second: new Set([{ a: 1 }]),
            expected: true,
        },
        {
            scenario: "array buffers with the same bytes",
            first: new Uint8Array([1, 2, 3]).buffer,
            second: new Uint8Array([1, 2, 3]).buffer,
            expected: true,
        },
        {
            scenario: "array buffers with different bytes",
            first: new Uint8Array([1, 2, 3]).buffer,
            second: new Uint8Array([1, 2, 4]).buffer,
            expected: false,
        },
        {
            scenario: "typed arrays with the same values",
            first: new Float32Array([1.5, 2.5]),
            second: new Float32Array([1.5, 2.5]),
            expected: true,
        },
        {
            scenario: "typed arrays with different values",
            first: new Uint8Array([1, 2]),
            second: new Uint8Array([1, 3]),
            expected: false,
        },
        {
            scenario: "typed arrays of different types",
            first: new Uint8Array([1, 2]),
            second: new Int8Array([1, 2]),
            expected: false,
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
            scenario: "errors with the same name and message",
            first: new Error("boom"),
            second: new Error("boom"),
            expected: true,
        },
        {
            scenario: "errors with different messages",
            first: new Error("boom"),
            second: new Error("bang"),
            expected: false,
        },
        {
            scenario: "errors of different classes",
            first: new Error("boom"),
            second: new TypeError("boom"),
            expected: false,
        },
        {
            scenario: "errors with different causes",
            first: new Error("boom", { cause: "a" }),
            second: new Error("boom", { cause: "b" }),
            expected: false,
        },
        {
            scenario: "errors with equal causes",
            first: new Error("boom", { cause: "a" }),
            second: new Error("boom", { cause: "a" }),
            expected: true,
        },
        {
            scenario: "two different weak maps",
            first: new WeakMap(),
            second: new WeakMap(),
            expected: false,
        },
        {
            scenario: "two different weak sets",
            first: new WeakSet(),
            second: new WeakSet(),
            expected: false,
        },
        {
            scenario: "an array and an object with the same keys",
            first: [1, 2],
            second: { 0: 1, 1: 2, length: 2 },
            expected: false,
        },
        {
            scenario: "a date and a number with the same time value",
            first: new Date(5),
            second: 5,
            expected: false,
        },
        {
            scenario: "deeply nested arrays that match",
            first: [1, [2, [3, { a: [4] }]]],
            second: [1, [2, [3, { a: [4] }]]],
            expected: true,
        },
        {
            scenario: "deeply nested arrays that differ at the deepest value",
            first: [1, [2, [3, { a: [4] }]]],
            second: [1, [2, [3, { a: [5] }]]],
            expected: false,
        },
        {
            scenario: "objects with the same size but different keys",
            first: { a: 1 },
            second: { b: 1 },
            expected: false,
        },
        {
            scenario: "null and an empty object",
            first: null,
            second: {},
            expected: false,
        },
        {
            scenario: "two empty arrays",
            first: [],
            second: [],
            expected: true,
        },
    ])("compares $scenario", ({ first, second, expected }) => {
        expect(isEqual({ first, second })).toBe(expected);
        expect(isEqual({ first: second, second: first })).toBe(expected);
    });

    it("does not change either argument", () => {
        const first = { list: [1, { a: 2 }], map: new Map([["k", 1]]) };
        const second = { list: [1, { a: 2 }], map: new Map([["k", 1]]) };

        isEqual({ first, second });

        expect(first).toEqual({
            list: [1, { a: 2 }],
            map: new Map([["k", 1]]),
        });
        expect(second).toEqual(first);
    });

    it("returns false for a non-object argument and does not throw", () => {
        expect(isEqual(null as unknown as IsEqualArgumentsType)).toBe(false);
        expect(isEqual(undefined as unknown as IsEqualArgumentsType)).toBe(
            false,
        );
    });

    it("is reflexive and symmetric for plain records and arrays", () => {
        const jsonValue = fc.letrec((tie) => ({
            node: fc.oneof(
                { maxDepth: 2 },
                fc.integer(),
                fc.string(),
                fc.boolean(),
                fc.constant(null),
                fc.array(tie("node"), { maxLength: 4 }),
                fc.dictionary(
                    fc.string({ minLength: 1, maxLength: 8 }),
                    tie("node"),
                    {
                        maxKeys: 4,
                    },
                ),
            ),
        })).node;

        fc.assert(
            fc.property(jsonValue, jsonValue, (first, second) => {
                expect(isEqual({ first, second: first })).toBe(true);
                expect(isEqual({ first, second })).toBe(
                    isEqual({ first: second, second: first }),
                );
            }),
            { numRuns: 25, seed: 1 },
        );
    });
});

describe("isEqual typed arrays and hidden symbols", () => {
    it("treats typed arrays of different lengths as different", () => {
        expect(
            isEqual({
                first: new Uint8Array([1]),
                second: new Uint8Array([1, 2]),
            }),
        ).toBe(false);
    });

    it("compares only enumerable symbols unless includeNonEnumerable is set", () => {
        const hidden = Symbol("hidden");
        const first: Record<PropertyKey, unknown> = { a: 1 };
        const second: Record<PropertyKey, unknown> = { a: 1 };
        Object.defineProperty(first, hidden, { value: 1, enumerable: false });
        expect(isEqual({ first, second, includeSymbols: true })).toBe(true);
        expect(
            isEqual({
                first,
                second,
                includeSymbols: true,
                includeNonEnumerable: true,
            }),
        ).toBe(false);
    });
});
