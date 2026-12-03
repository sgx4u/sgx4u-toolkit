import fc from "fast-check";
import { expect, it } from "vitest";
import { implies } from "../index.js";

/** A function whose `name` is empty, so error text says `a function`. */
function createAnonymousFunction(): () => undefined {
    return function () {
        return undefined;
    };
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

it("matches material implication", () => {
    expect(implies({ antecedent: true, consequent: true })).toBe(true);
    expect(implies({ antecedent: true, consequent: false })).toBe(false);
    expect(implies({ antecedent: false, consequent: true })).toBe(true);
    expect(implies({ antecedent: false, consequent: false })).toBe(true);
    fc.assert(
        fc.property(fc.boolean(), fc.boolean(), (antecedent, consequent) => {
            return (
                implies({ antecedent, consequent }) ===
                (!antecedent || consequent)
            );
        }),
        { numRuns: 20, seed: 20_261_130 },
    );
});

it("returns undefined when either value is not a primitive boolean", () => {
    expect(implies({ antecedent: true, consequent: 1 })).toBeUndefined();
    expect(implies({ antecedent: "true", consequent: false })).toBeUndefined();
    expect(implies({ antecedent: true } as never)).toBeUndefined();
});

it("throws when the argument is not an object", () => {
    expect(() => implies(null as never)).toThrow(TypeError);
    expect(() => implies(undefined as never)).toThrow(
        /implies: expected "input" to be an object/,
    );
    expect(() => implies(true as never)).toThrow(TypeError);
    expect(() => implies([] as never)).toThrow(
        'implies: expected "input" to be an object, but received an array of length 0.',
    );
});

it.each([
    { value: null, received: "null", scenario: "null" },
    { value: undefined, received: "undefined", scenario: "undefined" },
    { value: true, received: "true", scenario: "a boolean" },
    { value: 1n, received: "1n", scenario: "a bigint" },
    {
        value: createAnonymousFunction(),
        received: "a function",
        scenario: "an anonymous function",
    },
    {
        value: function parse() {
            return undefined;
        },
        received: "a function named parse",
        scenario: "a named function",
    },
])("names $scenario in the error message", ({ value, received }) => {
    expect(() => implies(value as never)).toThrow(
        new TypeError(
            `implies: expected "input" to be an object, but received ${received}.`,
        ),
    );
});

it("names a function whose name getter throws", () => {
    expect(() => implies(createFunctionWithThrowingName() as never)).toThrow(
        new TypeError(
            'implies: expected "input" to be an object, but received a function.',
        ),
    );
});
