import { describe, expect, it } from "vitest";
import { describeReceived } from "./describe-received.util.js";

function parse(): void {}

describe("describeReceived", () => {
    it.each([
        { scenario: "a string, quoted", value: 'a"b', expected: '"a\\"b"' },
        { scenario: "a number", value: 42, expected: "42" },
        { scenario: "a boolean", value: true, expected: "true" },
        { scenario: "null", value: null, expected: "null" },
        { scenario: "undefined", value: undefined, expected: "undefined" },
        { scenario: "a bigint", value: 1n, expected: "1n" },
        { scenario: "a symbol", value: Symbol("id"), expected: "Symbol(id)" },
        {
            scenario: "a named function",
            value: parse,
            expected: "a function named parse",
        },
        {
            scenario: "an anonymous function",
            value: Object.defineProperty(() => 1, "name", { value: "" }),
            expected: "a function",
        },
        {
            scenario: "an array",
            value: [1, 2, 3],
            expected: "an array of length 3",
        },
        { scenario: "a plain object", value: {}, expected: "an object" },
        {
            scenario: "a null-prototype object",
            value: Object.create(null) as object,
            expected: "an object",
        },
        { scenario: "a Date", value: new Date(0), expected: "a Date" },
        { scenario: "an Error", value: new Error("x"), expected: "an Error" },
        {
            scenario: "a tagged object",
            value: Object.create({ [Symbol.toStringTag]: "Vault" }) as object,
            expected: "a Vault",
        },
    ])("describes $scenario", ({ value, expected }) => {
        expect(describeReceived(value)).toBe(expected);
    });

    it("falls back without throwing for throwing getters and a revoked proxy", () => {
        const throwingName = Object.defineProperty(() => 1, "name", {
            get: () => {
                throw new Error("no name");
            },
        });
        const throwingConstructor = Object.create(
            { [Symbol.toStringTag]: "Tagged" },
            {
                constructor: {
                    get: () => {
                        throw new Error("no constructor");
                    },
                },
            },
        ) as object;
        const throwingTag = Object.create(
            Object.defineProperty({}, Symbol.toStringTag, {
                get: () => {
                    throw new Error("no tag");
                },
            }),
            { constructor: { value: { name: "" } } },
        ) as object;
        const { proxy, revoke } = Proxy.revocable({}, {});
        revoke();

        expect(describeReceived(throwingName)).toBe("a function");
        expect(describeReceived(throwingConstructor)).toBe("a Tagged");
        expect(describeReceived(throwingTag)).toBe("an object");
        expect(describeReceived(proxy)).toBe("an object");
    });
});
