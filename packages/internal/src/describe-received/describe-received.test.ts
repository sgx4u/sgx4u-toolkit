import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { describeReceived } from "./describe-received.js";

/** A function whose `name` is empty, so the label is `a function`. */
function createAnonymousFunction(): () => undefined {
    return function () {
        return undefined;
    };
}

function createTaggedObject(tag: string): object {
    const value = Object.create(Object.create(null)) as {
        [Symbol.toStringTag]?: string;
    };
    value[Symbol.toStringTag] = tag;
    return value;
}

function createFunctionWithThrowingName(): object {
    return new Proxy(
        function parse() {
            return undefined;
        },
        {
            get(target, property, receiver) {
                if (property === "name") {
                    throw new Error("no");
                }

                return Reflect.get(target, property, receiver);
            },
        },
    );
}

function createArrayWithThrowingLength(): unknown[] {
    return new Proxy([1, 2, 3], {
        get(target, property, receiver) {
            if (property === "length") {
                throw new Error("no");
            }

            return Reflect.get(target, property, receiver);
        },
    });
}

function createObjectWithThrowingTag(): object {
    const value = Object.create(Object.create(null));
    Object.defineProperty(value, Symbol.toStringTag, {
        get() {
            throw new Error("no");
        },
    });
    return value;
}

class Widget {}

/** Looks like a Date to `Object.prototype.toString` but has no date slot. */
class FakeDate {
    public get [Symbol.toStringTag](): string {
        return "Date";
    }

    public getTime(): number {
        throw new Error("not a date");
    }
}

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
        {
            value: createAnonymousFunction(),
            expected: "a function",
            scenario: "an anonymous function",
        },
        {
            value: function parse() {
                return undefined;
            },
            expected: "a function named parse",
            scenario: "a named function",
        },
        {
            value: Widget,
            expected: "a function named Widget",
            scenario: "a class constructor",
        },
        {
            value: createFunctionWithThrowingName(),
            expected: "a function",
            scenario: "a function whose name throws",
        },
        {
            value: [],
            expected: "an array of length 0",
            scenario: "an empty array",
        },
        {
            value: [1, 2, 3],
            expected: "an array of length 3",
            scenario: "an array of length 3",
        },
        {
            value: createArrayWithThrowingLength(),
            expected: "an object",
            scenario: "an array whose length throws",
        },
        { value: {}, expected: "an object", scenario: "a plain object" },
        {
            value: Object.create(null),
            expected: "an object",
            scenario: "a null-prototype object",
        },
        {
            value: Object.create(Object.create(null)),
            expected: "an object",
            scenario: "an object with no constructor name",
        },
        {
            value: new Date("2026-01-15T00:00:00.000Z"),
            expected: "a Date",
            scenario: "a Date",
        },
        {
            value: new Date(Number.NaN),
            expected: "Invalid Date",
            scenario: "an Invalid Date",
        },
        {
            value: new (class extends Date {
                public override getTime(): number {
                    throw new Error("getTime failed");
                }
            })(0),
            expected: "a Date",
            scenario: "a Date subclass whose getTime override throws",
        },
        {
            value: new FakeDate(),
            expected: "a FakeDate",
            scenario: "an object that only fakes the Date tag",
        },
        { value: new Map(), expected: "a Map", scenario: "a Map" },
        { value: new Set(), expected: "a Set", scenario: "a Set" },
        {
            value: Promise.resolve(1),
            expected: "a Promise",
            scenario: "a Promise",
        },
        { value: /x/, expected: "a RegExp", scenario: "a RegExp" },
        {
            value: new Error("e"),
            expected: "an Error",
            scenario: "an Error",
        },
        {
            value: new TypeError("e"),
            expected: "a TypeError",
            scenario: "a TypeError",
        },
        {
            value: new Widget(),
            expected: "a Widget",
            scenario: "a class instance",
        },
        {
            value: new Number(1),
            expected: "a Number",
            scenario: "a boxed number",
        },
        {
            value: new String("hi"),
            expected: "a String",
            scenario: "a boxed string",
        },
        {
            value: new Uint8Array(1),
            expected: "an Uint8Array",
            scenario: "a Uint8Array",
        },
        {
            value: new ArrayBuffer(8),
            expected: "an ArrayBuffer",
            scenario: "an ArrayBuffer",
        },
        {
            value: createTaggedObject("Module"),
            expected: "a Module",
            scenario: "an object with a toStringTag",
        },
        {
            value: createTaggedObject("URL"),
            expected: "an URL",
            scenario: "an object with a vowel toStringTag",
        },
        {
            value: createObjectWithThrowingTag(),
            expected: "an object",
            scenario: "an object whose toStringTag throws",
        },
    ])("writes $scenario as $expected", ({ value, expected }) => {
        expect(describeReceived(value)).toBe(expected);
    });

    it("falls back to an object when a proxy throws", () => {
        const { proxy, revoke } = Proxy.revocable(
            {},
            {
                getPrototypeOf() {
                    throw new Error("revoked");
                },
                get() {
                    throw new Error("revoked");
                },
            },
        );
        revoke();
        expect(describeReceived(proxy)).toBe("an object");
    });

    it("never throws and always returns a non-empty string", () => {
        fc.assert(
            fc.property(fc.anything(), (value) => {
                const label = describeReceived(value);
                return typeof label === "string" && label.length > 0;
            }),
        );
    });
});
