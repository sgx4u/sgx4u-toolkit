import { describe, expect, it } from "vitest";
import { stripHiddenCharacters } from "../index.js";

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

describe("stripHiddenCharacters", () => {
    it("removes hidden characters and can normalize afterwards", () => {
        expect(stripHiddenCharacters("a\u200Bb")).toBe("ab");
        expect(
            stripHiddenCharacters("e\u0301\u200B", { normalize: "NFC" }),
        ).toBe("é");
    });

    it("returns text unchanged when it has no hidden characters", () => {
        expect(stripHiddenCharacters("café")).toBe("café");
    });

    it("is idempotent", () => {
        const once = stripHiddenCharacters("a\u200B\u0000b");
        expect(stripHiddenCharacters(once)).toBe(once);
    });

    it("does not throw for a lone surrogate", () => {
        expect(stripHiddenCharacters("\uD800\u200B")).toBe("\uD800");
    });

    it("throws TypeError for a non-string or a bad normalization", () => {
        expect(() => stripHiddenCharacters(false as unknown as string)).toThrow(
            TypeError,
        );
        expect(() =>
            stripHiddenCharacters("a", { normalize: "NFD" as "NFC" }),
        ).toThrow(/expected "options.normalize" to be/);
    });

    it.each([
        { text: false, received: "false", scenario: "a boolean" },
        { text: 1, received: "1", scenario: "a number" },
        {
            text: createAnonymousFunction(),
            received: "a function",
            scenario: "an anonymous function",
        },
        {
            text: function parse() {
                return undefined;
            },
            received: "a function named parse",
            scenario: "a named function",
        },
        { text: {}, received: "an object", scenario: "a plain object" },
        { text: new Date(), received: "a Date", scenario: "a Date" },
    ])("names $scenario as the received text", ({ text, received }) => {
        expect(() => stripHiddenCharacters(text as never)).toThrow(
            new TypeError(
                `stripHiddenCharacters: expected "text" to be a string, but received ${received}.`,
            ),
        );
    });
});

describe("stripHiddenCharacters received-value wording", () => {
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
            value: createFunctionWithThrowingName(),
            received: "a function",
            scenario: "a function whose name throws",
        },
        {
            value: createObjectWithThrowingTag(),
            received: "an object",
            scenario: "an object whose tag throws",
        },
    ])("names $scenario in the error message", ({ value, received }) => {
        expect(() => stripHiddenCharacters(value as never)).toThrow(
            new TypeError(
                `stripHiddenCharacters: expected "text" to be a string, but received ${received}.`,
            ),
        );
    });
});
