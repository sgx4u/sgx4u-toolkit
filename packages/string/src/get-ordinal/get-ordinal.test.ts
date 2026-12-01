import { describe, expect, it } from "vitest";
import { getOrdinal } from "./get-ordinal.js";

/** A function whose `name` is empty, so error text says `a function`. */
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

describe("getOrdinal", () => {
    it("uses English suffixes", () => {
        expect(getOrdinal({ count: 1 })).toBe("1st");
        expect(getOrdinal({ count: 2 })).toBe("2nd");
        expect(getOrdinal({ count: 3 })).toBe("3rd");
        expect(getOrdinal({ count: 11 })).toBe("11th");
        expect(getOrdinal({ count: 21 })).toBe("21st");
        expect(() => getOrdinal({ count: 1, locale: "fr" })).toThrow(
            RangeError,
        );
    });
});

describe("getOrdinal suffixes", () => {
    it.each([
        { count: 1, expected: "1st" },
        { count: 2, expected: "2nd" },
        { count: 3, expected: "3rd" },
        { count: 4, expected: "4th" },
        { count: 11, expected: "11th" },
        { count: 12, expected: "12th" },
        { count: 13, expected: "13th" },
        { count: 21, expected: "21st" },
        { count: 22, expected: "22nd" },
        { count: 23, expected: "23rd" },
        { count: 103, expected: "103rd" },
        { count: 111, expected: "111th" },
        { count: -3, expected: "-3rd" },
        { count: 0, expected: "0th" },
    ])("writes $count as $expected", ({ count, expected }) => {
        expect(getOrdinal({ count })).toBe(expected);
    });
});

describe("getOrdinal invalid options description", () => {
    it.each([
        { options: null, received: "null", scenario: "null" },
        { options: undefined, received: "undefined", scenario: "undefined" },
        { options: "a", received: '"a"', scenario: "a string" },
        { options: 1, received: "1", scenario: "a number" },
        { options: true, received: "true", scenario: "a boolean" },
        { options: 1n, received: "1n", scenario: "a bigint" },
        { options: Symbol("s"), received: "Symbol(s)", scenario: "a symbol" },
        {
            options: createAnonymousFunction(),
            received: "a function",
            scenario: "an anonymous function",
        },
        {
            options: function parse() {
                return undefined;
            },
            received: "a function named parse",
            scenario: "a named function",
        },
        {
            options: [],
            received: "an array of length 0",
            scenario: "an empty array",
        },
        {
            options: { count: [1, 2, 3] },
            received: "an array of length 3",
            scenario: "an array count",
        },
        {
            options: { count: {} },
            received: "an object",
            scenario: "a plain object count",
        },
        {
            options: { count: Object.create(null) },
            received: "an object",
            scenario: "a null-prototype object count",
        },
        {
            options: { count: new Date("2026-01-15T00:00:00.000Z") },
            received: "a Date",
            scenario: "a Date count",
        },
        {
            options: { count: new Map() },
            received: "a Map",
            scenario: "a Map count",
        },
        {
            options: { count: new Error("no") },
            received: "an Error",
            scenario: "an Error count",
        },
        {
            options: { count: new TypeError("no") },
            received: "a TypeError",
            scenario: "a TypeError count",
        },
    ])("names $scenario in the error message", ({ options, received }) => {
        expect(() => getOrdinal(options as never)).toThrow(
            new TypeError(
                `getOrdinal: expected "count" to be a number, but received ${received}.`,
            ),
        );
    });

    it.each([
        {
            options: { count: new Uint8Array(2) },
            received: "an Uint8Array",
            scenario: "a Uint8Array count",
        },
        {
            options: { count: createTaggedObject("Module") },
            received: "a Module",
            scenario: "a tagged object count",
        },
        {
            options: { count: createTaggedObject("URL") },
            received: "an URL",
            scenario: "a vowel-tagged object count",
        },
        {
            options: { count: Object.create(Object.create(null)) },
            received: "an object",
            scenario: "a nameless object count",
        },
        {
            options: { count: createArrayWithThrowingLength() },
            received: "an object",
            scenario: "an array whose length throws",
        },
        {
            options: createFunctionWithThrowingName(),
            received: "a function",
            scenario: "a function whose name throws",
        },
        {
            options: { count: createObjectWithThrowingTag() },
            received: "an object",
            scenario: "an object whose tag throws",
        },
    ])("names $scenario in the error message", ({ options, received }) => {
        expect(() => getOrdinal(options as never)).toThrow(
            new TypeError(
                `getOrdinal: expected "count" to be a number, but received ${received}.`,
            ),
        );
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
        expect(() => getOrdinal({ count: proxy } as never)).toThrow(
            new TypeError(
                'getOrdinal: expected "count" to be a number, but received an object.',
            ),
        );
    });
});

describe("getOrdinal counts and locale", () => {
    it.each([{ count: -1, expected: "-1st", scenario: "a negative count" }])(
        "formats $scenario",
        ({ count, expected }) => {
            expect(getOrdinal({ count })).toBe(expected);
        },
    );

    it("throws a RangeError for a fractional count", () => {
        expect(() => getOrdinal({ count: 1.5 })).toThrow(RangeError);
    });
});
