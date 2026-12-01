import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { describeReceived, formatExpectedError } from "./index.js";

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
            })(),
            expected: "Invalid Date",
            scenario: "a Date whose getTime throws",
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

describe("formatExpectedError", () => {
    it("names the function, parameter, expected wording, and received value", () => {
        function parse() {
            return undefined;
        }

        expect(
            formatExpectedError(
                "take",
                "count",
                "a non-negative integer",
                parse,
            ),
        ).toBe(
            'take: expected "count" to be a non-negative integer, but received a function named parse.',
        );
    });

    it("quotes an option path that includes dots and indexes", () => {
        expect(
            formatExpectedError(
                "retry",
                "options.maxAttempts",
                "a positive integer",
                -1,
            ),
        ).toBe(
            'retry: expected "options.maxAttempts" to be a positive integer, but received -1.',
        );
        expect(
            formatExpectedError("detect", "detectors[2]", "a function", "no"),
        ).toBe(
            'detect: expected "detectors[2]" to be a function, but received "no".',
        );
    });

    it("uses describeReceived for the received value", () => {
        expect(
            formatExpectedError("take", "count", "a number", [1, 2, 3]),
        ).toBe(
            'take: expected "count" to be a number, but received an array of length 3.',
        );
    });

    it("matches the message shape for every input and never throws", () => {
        fc.assert(
            fc.property(
                fc.string(),
                fc.string(),
                fc.string(),
                fc.anything(),
                (functionName, parameterPath, expected, value) => {
                    const message = formatExpectedError(
                        functionName,
                        parameterPath,
                        expected,
                        value,
                    );
                    return (
                        message ===
                        `${functionName}: expected "${parameterPath}" to be ${expected}, but received ${describeReceived(value)}.`
                    );
                },
            ),
        );
    });
});
