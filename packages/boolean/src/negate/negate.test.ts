import { describe, expect, it } from "vitest";
import { negate } from "../index.js";

function createTaggedObject(tag: string): object {
    const value = Object.create(Object.create(null)) as {
        [Symbol.toStringTag]?: string;
    };
    value[Symbol.toStringTag] = tag;
    return value;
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

it("returns the opposite of the predicate", () => {
    const negative = negate((value: number) => value > 0);
    expect(negative(-1)).toBe(true);
    expect(negative(2)).toBe(false);
});

it("propagates a throw and rejects a non-function", () => {
    const exploding = negate(() => {
        throw new Error("boom");
    });
    expect(() => exploding(1)).toThrow("boom");
    expect(() => negate(true as never)).toThrow(
        /negate: expected "predicate" to be a function/,
    );
});

describe("negate received-value wording", () => {
    it.each([
        {
            value: new Uint8Array(2),
            received: "an Uint8Array",
            scenario: "a Uint8Array",
        },
        {
            value: createTaggedObject("Module"),
            received: "a Module",
            scenario: "a tagged object",
        },
        {
            value: createTaggedObject("URL"),
            received: "an URL",
            scenario: "a vowel-tagged object",
        },
        {
            value: Object.create(Object.create(null)),
            received: "an object",
            scenario: "a nameless object",
        },
        {
            value: createArrayWithThrowingLength(),
            received: "an object",
            scenario: "an array whose length throws",
        },
        {
            value: createObjectWithThrowingTag(),
            received: "an object",
            scenario: "an object whose tag throws",
        },
    ])("names $scenario in the error message", ({ value, received }) => {
        expect(() => negate(value as never)).toThrow(
            new TypeError(
                `negate: expected "predicate" to be a function, but received ${received}.`,
            ),
        );
    });
});
