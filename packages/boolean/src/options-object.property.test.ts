import fc from "fast-check";
import { describe, expect, it } from "vitest";
import {
    createBoolean,
    formatBoolean,
    getBooleanWords,
    implies,
    impliesPass,
} from "./index.js";

const propertyParameters = { numRuns: 80, seed: 20_261_203 };

/** One callable type so the five option functions can be looped over. */
type OptionsObjectFunction = {
    name: string;
    path: "input" | "config";
    fn: (input: never) => unknown;
};

const optionsObjectFunctions: readonly OptionsObjectFunction[] = [
    { name: "formatBoolean", path: "input", fn: formatBoolean },
    { name: "getBooleanWords", path: "input", fn: getBooleanWords },
    { name: "implies", path: "input", fn: implies },
    { name: "impliesPass", path: "input", fn: impliesPass },
    { name: "createBoolean", path: "config", fn: createBoolean },
];

const arrayArbitrary = fc.oneof(
    fc.array(fc.jsonValue(), { maxLength: 8 }),
    fc.integer({ min: 0, max: 6 }).map((length) => {
        const values: unknown[] = [];
        values.length = length;
        return values;
    }),
);

const plainObjectArbitrary = fc.oneof(
    fc.constant({}),
    fc.constant(Object.create(null) as Record<string, unknown>),
    fc.dictionary(fc.string({ maxLength: 8 }), fc.jsonValue(), { maxKeys: 6 }),
    fc.record(
        {
            value: fc.boolean(),
            locale: fc.constantFrom("en", "fr"),
            style: fc.constantFrom("yes-no", "true-false"),
            antecedent: fc.boolean(),
            consequent: fc.boolean(),
        },
        { requiredKeys: [] },
    ),
);

/** The TypeError text when an options object is an array. */
function arrayShapeMessage(
    functionName: string,
    path: string,
    values: unknown[],
): string {
    return `${functionName}: expected "${path}" to be an object, but received an array of length ${values.length}.`;
}

/** True when `error` is the options-shape TypeError, not a later field error. */
function isShapeError(
    error: unknown,
    functionName: string,
    path: string,
): boolean {
    return (
        error instanceof TypeError &&
        error.message.startsWith(
            `${functionName}: expected "${path}" to be an object`,
        )
    );
}

describe("options must be a non-array object", () => {
    it("rejects every array as the options argument", () => {
        fc.assert(
            fc.property(arrayArbitrary, (values) => {
                for (const { name, path, fn } of optionsObjectFunctions) {
                    expect(() => fn(values as never)).toThrow(
                        new TypeError(arrayShapeMessage(name, path, values)),
                    );
                }
            }),
            propertyParameters,
        );
    });

    it("does not reject a plain object for the options shape", () => {
        fc.assert(
            fc.property(plainObjectArbitrary, (input) => {
                expect(Array.isArray(input)).toBe(false);
                expect(input === null).toBe(false);
                expect(typeof input).toBe("object");

                for (const { name, path, fn } of optionsObjectFunctions) {
                    try {
                        fn(input as never);
                    } catch (error) {
                        expect(isShapeError(error, name, path)).toBe(false);
                    }
                }
            }),
            propertyParameters,
        );
    });
});
