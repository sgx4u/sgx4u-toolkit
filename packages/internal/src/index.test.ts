import { describe, expect, it } from "vitest";
import { describeReceived } from "./index.js";

describe("describeReceived", () => {
    it.each([
        { value: undefined, expected: "undefined", scenario: "undefined" },
        { value: null, expected: "null", scenario: "null" },
        { value: true, expected: "true", scenario: "true" },
        { value: false, expected: "false", scenario: "false" },
        { value: 0, expected: "0", scenario: "zero" },
        { value: -0, expected: "0", scenario: "negative zero" },
        { value: 1, expected: "1", scenario: "a number" },
        { value: Number.NaN, expected: "NaN", scenario: "NaN" },
        {
            value: Number.POSITIVE_INFINITY,
            expected: "Infinity",
            scenario: "Infinity",
        },
        {
            value: Number.NEGATIVE_INFINITY,
            expected: "-Infinity",
            scenario: "-Infinity",
        },
        { value: "", expected: '""', scenario: "an empty string" },
        { value: "hello", expected: '"hello"', scenario: "a string" },
        {
            value: 'say "hi"',
            expected: '"say \\"hi\\""',
            scenario: "a string with quotes",
        },
        { value: 0n, expected: "0n", scenario: "bigint zero" },
        { value: 1n, expected: "1n", scenario: "a bigint" },
        { value: -10n, expected: "-10n", scenario: "a negative bigint" },
        {
            value: Symbol("x"),
            expected: "Symbol(x)",
            scenario: "a symbol",
        },
        {
            value: Symbol.for("id"),
            expected: "Symbol(id)",
            scenario: "a registered symbol",
        },
    ])("writes $scenario as $expected", ({ value, expected }) => {
        expect(describeReceived(value)).toBe(expected);
    });

    it.each([
        {
            value: function foo() {},
            expected: "[object Function]",
            scenario: "a function",
        },
        {
            value: () => undefined,
            expected: "[object Function]",
            scenario: "an arrow function",
        },
        { value: [], expected: "[object Array]", scenario: "an empty array" },
        { value: [1, 2], expected: "[object Array]", scenario: "an array" },
        {
            value: { a: 1 },
            expected: "[object Object]",
            scenario: "a plain object",
        },
        {
            value: new Date("2026-01-15T00:00:00.000Z"),
            expected: "[object Date]",
            scenario: "a Date",
        },
        {
            value: new Date(Number.NaN),
            expected: "[object Date]",
            scenario: "an Invalid Date",
        },
        { value: new Map(), expected: "[object Map]", scenario: "a Map" },
        { value: new Set(), expected: "[object Set]", scenario: "a Set" },
        {
            value: Promise.resolve(1),
            expected: "[object Promise]",
            scenario: "a Promise",
        },
        { value: /x/, expected: "[object RegExp]", scenario: "a RegExp" },
        {
            value: new Error("e"),
            expected: "[object Error]",
            scenario: "an Error",
        },
        {
            value: new Number(1),
            expected: "[object Number]",
            scenario: "a boxed number",
        },
        {
            value: new String("hi"),
            expected: "[object String]",
            scenario: "a boxed string",
        },
        {
            value: new Uint8Array(1),
            expected: "[object Uint8Array]",
            scenario: "a Uint8Array",
        },
        {
            value: new ArrayBuffer(8),
            expected: "[object ArrayBuffer]",
            scenario: "an ArrayBuffer",
        },
    ])("writes $scenario as $expected", ({ value, expected }) => {
        expect(describeReceived(value)).toBe(expected);
    });
});
