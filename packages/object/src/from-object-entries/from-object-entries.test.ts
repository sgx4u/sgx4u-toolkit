import { describe, expect, it } from "vitest";
import { fromObjectEntries } from "./from-object-entries.js";

describe("fromObjectEntries", () => {
    it("builds an object and skips dangerous keys", () => {
        expect(
            fromObjectEntries([
                ["id", 1],
                ["name", "Ada"],
            ]),
        ).toEqual({ id: 1, name: "Ada" });
        const parsed = JSON.parse('{"__proto__": {"polluted": true}, "ok": 1}');
        const built = fromObjectEntries(Object.entries(parsed));
        expect(built).toEqual({ ok: 1 });
        expect(Object.hasOwn(Object.prototype, "polluted")).toBe(false);
        expect(fromObjectEntries(null as unknown as [])).toBeUndefined();
        expect(fromObjectEntries("ab" as unknown as [])).toBeUndefined();
        expect(
            fromObjectEntries([["only"] as unknown as [string, unknown]]),
        ).toEqual({});
    });
});

describe("fromObjectEntries entry shapes", () => {
    it.each([
        {
            scenario: "a non-object item",
            entries: [1, ["kept", 1]],
            expected: { kept: 1 },
        },
        {
            scenario: "a null item",
            entries: [null, ["kept", 1]],
            expected: { kept: 1 },
        },
        {
            scenario: "an array with fewer than two items",
            entries: [["lonely"], ["kept", 1]],
            expected: { kept: 1 },
        },
        {
            scenario: "an item whose key is a boolean",
            entries: [
                [true, 1],
                ["kept", 1],
            ],
            expected: { kept: 1 },
        },
        {
            scenario: "a number key stored as a string",
            entries: [[7, "seven"]],
            expected: { "7": "seven" },
        },
        {
            scenario: "an array-like object with a string key",
            entries: [{ 0: "like", 1: "value" }],
            expected: { like: "value" },
        },
    ])("handles $scenario", ({ entries, expected }) => {
        expect(
            fromObjectEntries(
                entries as unknown as Iterable<readonly [PropertyKey, unknown]>,
            ),
        ).toEqual(expected);
    });

    it("stores a symbol key as an own symbol property", () => {
        const symbol = Symbol("key");
        const result = fromObjectEntries([[symbol, 1]]);
        expect((result as Record<symbol, unknown>)[symbol]).toBe(1);
    });

    it.each([
        { scenario: "a number", value: 5 },
        { scenario: "null", value: null },
        { scenario: "undefined", value: undefined },
        { scenario: "a plain object", value: {} },
        { scenario: "a string", value: "ab" },
    ])("returns undefined for $scenario", ({ value }) => {
        expect(
            fromObjectEntries(
                value as unknown as Iterable<readonly [PropertyKey, unknown]>,
            ),
        ).toBeUndefined();
    });
});
