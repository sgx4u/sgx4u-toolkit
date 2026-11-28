import { describe, expect, it } from "vitest";
import { getObjectKeys } from "./get-object-keys.js";

describe("getObjectKeys", () => {
    it("lists string keys and optional symbols", () => {
        const symbol = Symbol("id");
        const object = { name: "Ada", [symbol]: 1 };
        expect(getObjectKeys(object)).toEqual(["name"]);
        expect(getObjectKeys({ object, includeSymbols: true })).toEqual([
            "name",
            symbol,
        ]);
        expect(getObjectKeys(null)).toBeUndefined();
        expect(getObjectKeys({ object: null })).toBeUndefined();
        const hidden = {};
        Object.defineProperty(hidden, "secret", { value: 1 });
        expect(
            getObjectKeys({ object: hidden, includeNonEnumerable: true }),
        ).toEqual(["secret"]);
    });
});

describe("getObjectKeys symbols that are not enumerable", () => {
    it("leaves out a hidden symbol unless includeNonEnumerable is set", () => {
        const visible = Symbol("visible");
        const hidden = Symbol("hidden");
        const object: Record<PropertyKey, unknown> = { [visible]: 1 };
        Object.defineProperty(object, hidden, { value: 2, enumerable: false });
        expect(getObjectKeys({ object, includeSymbols: true })).toEqual([
            visible,
        ]);
        expect(
            getObjectKeys({
                object,
                includeSymbols: true,
                includeNonEnumerable: true,
            }),
        ).toEqual([visible, hidden]);
    });
});
