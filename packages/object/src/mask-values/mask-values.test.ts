import { describe, expect, it } from "vitest";
import { maskValues } from "./mask-values.js";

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

describe("maskValues", () => {
    it("replaces a found path and keeps the rest by reference", () => {
        const shared = { id: 1 };
        const source = { password: "secret", shared };
        const masked = maskValues({
            object: source,
            paths: ["password"],
        }) as { password: string; shared: { id: number } };
        expect(masked.password).toBe("[Redacted]");
        expect(masked.shared).toBe(shared);
        expect(source.password).toBe("secret");
    });

    it("ignores a missing path and an illegal path", () => {
        const source = { id: 1 };
        expect(maskValues({ object: source, paths: ["missing", "a..b"] })).toBe(
            source,
        );
    });

    it("uses a custom replacement and a JSON pointer", () => {
        const masked = maskValues({
            object: { user: { token: "abc" } },
            pathStyle: "json-pointer",
            paths: ["/user/token"],
            replaceWith: "hidden",
        }) as { user: { token: string } };
        expect(masked.user.token).toBe("hidden");
    });

    it("masks an array index", () => {
        expect(
            maskValues({
                object: ["a", "b"],
                paths: [[1]],
            }),
        ).toEqual(["a", "[Redacted]"]);
    });

    it("returns undefined for a non-object", () => {
        expect(maskValues({ object: null, paths: ["a"] })).toBeUndefined();
        expect(maskValues({ object: "ada", paths: [] })).toBeUndefined();
    });

    it("throws when pathStyle is invalid", () => {
        expect(() =>
            maskValues({
                object: { id: 1 },
                pathStyle: "nope" as "dot",
                paths: ["id"],
            }),
        ).toThrow(RangeError);
    });
});

describe("maskValues paths that are not a list", () => {
    it("returns the same object when paths is not an array", () => {
        const source = { id: 1 };
        expect(maskValues({ object: source, paths: "id" as never })).toBe(
            source,
        );
    });
});

describe("maskValues option errors name what was received", () => {
    it.each([
        {
            scenario: "a bigint",
            pathDelimiter: 10n,
            expectedText: "received 10n",
        },
        {
            scenario: "a symbol",
            pathDelimiter: Symbol("delimiter"),
            expectedText: "received Symbol(delimiter)",
        },
        {
            scenario: "an empty string",
            pathDelimiter: "",
            expectedText: 'received ""',
        },
        {
            scenario: "null",
            pathDelimiter: null,
            expectedText: "received null",
        },
        {
            scenario: "an object",
            pathDelimiter: {},
            expectedText: "received an object",
        },
        {
            scenario: "a Date",
            pathDelimiter: new Date(),
            expectedText: "received a Date",
        },
        {
            scenario: "an Error",
            pathDelimiter: new Error("no"),
            expectedText: "received an Error",
        },
        {
            scenario: "an array",
            pathDelimiter: [1, 2, 3],
            expectedText: "received an array of length 3",
        },
        {
            scenario: "a named function",
            pathDelimiter: function parse() {
                return undefined;
            },
            expectedText: "received a function named parse",
        },
        {
            scenario: "an anonymous function",
            pathDelimiter: createAnonymousFunction(),
            expectedText: "received a function",
        },
    ])(
        "throws a RangeError for $scenario as pathDelimiter",
        ({ pathDelimiter, expectedText }) => {
            expect(() =>
                maskValues({
                    object: { a: 1 },
                    paths: ["a"],
                    pathDelimiter: pathDelimiter as never,
                }),
            ).toThrow(
                new RangeError(
                    `maskValues: expected "pathDelimiter" to be a non-empty string, but ${expectedText}.`,
                ),
            );
        },
    );

    it("throws a RangeError that lists the allowed styles for a non-string pathStyle", () => {
        expect(() =>
            maskValues({
                object: { a: 1 },
                paths: ["a"],
                pathStyle: 1 as never,
            }),
        ).toThrow(
            new RangeError(
                'maskValues: expected "pathStyle" to be "dot" or "json-pointer", but received 1.',
            ),
        );
    });
});

describe("maskValues received-value wording", () => {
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
        expect(() =>
            maskValues({
                object: { a: 1 },
                paths: ["a"],
                pathDelimiter: value as never,
            }),
        ).toThrow(
            new RangeError(
                `maskValues: expected "pathDelimiter" to be a non-empty string, but received ${received}.`,
            ),
        );
    });
});

describe("maskValues batches", () => {
    it("masks several paths under one parent without editing the input", () => {
        const object = { user: { password: "a", token: "b", name: "Ada" } };
        const result = maskValues({
            object,
            paths: ["user.password", "user.token"],
        }) as typeof object;

        expect(result.user.name).toBe("Ada");
        expect(result.user.password).not.toBe("a");
        expect(result.user.password).toBe(result.user.token);
        expect(object.user.password).toBe("a");
        expect(object.user.token).toBe("b");
    });

    it("does not edit the replacement value when a later path goes inside it", () => {
        const replaceWith = { secret: "x" };
        const result = maskValues({
            object: { a: 1, b: { secret: 2 } },
            paths: ["a", "a.secret"],
            replaceWith,
        }) as { a: { secret: unknown } };

        expect(result.a).not.toBe(replaceWith);
        expect(result.a).toEqual({ secret: replaceWith });
        expect(replaceWith).toEqual({ secret: "x" });
    });
});
