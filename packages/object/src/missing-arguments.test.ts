import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
    applyObjectPatch,
    applyPathUpdates,
    diffObjects,
    evolve,
    findKey,
    findLastKey,
    findPath,
    findValue,
    formatObjectPath,
    getPath,
    getPaths,
    hasKey,
    hasOwnKey,
    hasPath,
    maskValues,
    omit,
    omitBy,
    omitPaths,
    pick,
    pickBy,
    pickPaths,
    revertObjectPatch,
    setPath,
    splitObject,
    transformObject,
    unsetPath,
    updatePath,
    walkObject,
} from "./index.js";

/** A function whose `name` is empty, so error text says `a function`. */
function createAnonymousFunction(): () => undefined {
    return function () {
        return undefined;
    };
}

type UnknownFunction = (value?: unknown) => unknown;

const returnFalseFunctions = [
    { name: "hasKey", call: hasKey as UnknownFunction },
    { name: "hasOwnKey", call: hasOwnKey as UnknownFunction },
    { name: "hasPath", call: hasPath as UnknownFunction },
] as const;

const returnUndefinedFunctions = [
    { name: "applyObjectPatch", call: applyObjectPatch as UnknownFunction },
    { name: "applyPathUpdates", call: applyPathUpdates as UnknownFunction },
    { name: "evolve", call: evolve as UnknownFunction },
    { name: "formatObjectPath", call: formatObjectPath as UnknownFunction },
    { name: "getPath", call: getPath as UnknownFunction },
    { name: "getPaths", call: getPaths as UnknownFunction },
    { name: "maskValues", call: maskValues as UnknownFunction },
    { name: "omit", call: omit as UnknownFunction },
    { name: "omitPaths", call: omitPaths as UnknownFunction },
    { name: "pick", call: pick as UnknownFunction },
    { name: "pickPaths", call: pickPaths as UnknownFunction },
    { name: "revertObjectPatch", call: revertObjectPatch as UnknownFunction },
    { name: "setPath", call: setPath as UnknownFunction },
    { name: "splitObject", call: splitObject as UnknownFunction },
    { name: "unsetPath", call: unsetPath as UnknownFunction },
] as const;

const throwFunctions = [
    {
        name: "findKey",
        call: findKey as UnknownFunction,
        argumentsName: "findKeyArguments",
    },
    {
        name: "findLastKey",
        call: findLastKey as UnknownFunction,
        argumentsName: "findLastKeyArguments",
    },
    {
        name: "findPath",
        call: findPath as UnknownFunction,
        argumentsName: "findPathArguments",
    },
    {
        name: "findValue",
        call: findValue as UnknownFunction,
        argumentsName: "findValueArguments",
    },
    {
        name: "omitBy",
        call: omitBy as UnknownFunction,
        argumentsName: "omitByArguments",
    },
    {
        name: "pickBy",
        call: pickBy as UnknownFunction,
        argumentsName: "pickByArguments",
    },
    {
        name: "transformObject",
        call: transformObject as UnknownFunction,
        argumentsName: "transformObjectArguments",
    },
    {
        name: "updatePath",
        call: updatePath as UnknownFunction,
        argumentsName: "updatePathArguments",
    },
    {
        name: "walkObject",
        call: walkObject as UnknownFunction,
        argumentsName: "walkObjectArguments",
    },
] as const;

const exampleValues: { scenario: string; value: unknown; received: string }[] =
    [
        { scenario: "no arguments", value: undefined, received: "undefined" },
        { scenario: "null", value: null, received: "null" },
        { scenario: "a number", value: 1, received: "1" },
        { scenario: "a string", value: "x", received: '"x"' },
        { scenario: "a boolean", value: true, received: "true" },
        { scenario: "an array", value: [], received: "an array of length 0" },
        {
            scenario: "an array of length 3",
            value: [1, 2, 3],
            received: "an array of length 3",
        },
        {
            scenario: "a symbol",
            value: Symbol.for("missing-arguments"),
            received: "Symbol(missing-arguments)",
        },
        { scenario: "a bigint", value: 1n, received: "1n" },
        {
            scenario: "an anonymous function",
            value: createAnonymousFunction(),
            received: "a function",
        },
        {
            scenario: "a named function",
            value: function parse() {
                return undefined;
            },
            received: "a function named parse",
        },
    ];

const nonObjectArbitrary = fc.oneof(
    fc.constant(null),
    fc.constant(undefined),
    fc.integer(),
    fc.double({ noNaN: false }),
    fc.string({ maxLength: 8 }),
    fc.boolean(),
    fc.bigInt(),
    fc.constantFrom(Symbol("a"), Symbol.for("b")),
    fc.array(fc.integer(), { maxLength: 4 }),
    fc.func(fc.constant(undefined)),
);

describe("missing or non-object arguments", () => {
    describe.each(returnFalseFunctions)("$name", ({ call }) => {
        it.each(exampleValues)("returns false for $scenario", ({ value }) => {
            expect(call(value)).toBe(false);
        });

        it("returns false for every generated non-object", () => {
            fc.assert(
                fc.property(nonObjectArbitrary, (value) => {
                    return call(value) === false;
                }),
                { numRuns: 100, seed: 20_261_203 },
            );
        });
    });

    describe.each(returnUndefinedFunctions)("$name", ({ call }) => {
        it.each(exampleValues)(
            "returns undefined for $scenario",
            ({ value }) => {
                expect(call(value)).toBeUndefined();
            },
        );

        it("returns undefined for every generated non-object", () => {
            fc.assert(
                fc.property(nonObjectArbitrary, (value) => {
                    return call(value) === undefined;
                }),
                { numRuns: 100, seed: 20_261_203 },
            );
        });
    });

    describe.each(throwFunctions)("$name", ({ call, argumentsName, name }) => {
        it.each(exampleValues)(
            "throws TypeError naming the arguments object for $scenario",
            ({ value, received }) => {
                expect(() => call(value)).toThrow(
                    new TypeError(
                        `${name}: expected "${argumentsName}" to be a plain object, but received ${received}.`,
                    ),
                );
            },
        );

        it("throws TypeError naming the arguments for every generated non-object", () => {
            fc.assert(
                fc.property(nonObjectArbitrary, (value) => {
                    try {
                        call(value);
                        return false;
                    } catch (error) {
                        return (
                            error instanceof TypeError &&
                            error.message.startsWith(
                                `${name}: expected "${argumentsName}" to be a plain object, but received `,
                            ) &&
                            !error.message.includes("Cannot read properties")
                        );
                    }
                }),
                { numRuns: 100, seed: 20_261_203 },
            );
        });
    });

    describe("diffObjects", () => {
        it.each(exampleValues)(
            "returns an unchanged missing-value diff for $scenario",
            ({ value }) => {
                expect(diffObjects(value as never)).toEqual({
                    kind: "unchanged",
                });
            },
        );

        it("returns a defined diff for every generated non-object", () => {
            fc.assert(
                fc.property(nonObjectArbitrary, (value) => {
                    const diff = diffObjects(value as never);
                    return diff !== undefined && typeof diff.kind === "string";
                }),
                { numRuns: 100, seed: 20_261_203 },
            );
        });
    });
});
