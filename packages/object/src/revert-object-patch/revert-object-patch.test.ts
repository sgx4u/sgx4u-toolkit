import { describe, expect, it } from "vitest";
import { diffObjects } from "../diff-objects/diff-objects.js";
import { valuesAreEqual } from "../utils/equal.util.js";
import { revertObjectPatch } from "./revert-object-patch.js";

describe("revertObjectPatch", () => {
    it("swaps added and removed and exchanges changed values", () => {
        const patch = diffObjects({
            first: { id: 1, city: "Paris" },
            second: { id: 2, name: "Ada" },
        });
        expect(
            revertObjectPatch({
                object: { id: 2, name: "Ada" },
                patch,
            }),
        ).toEqual({ id: 1, city: "Paris" });
    });

    it("restores an array after an insertion and a deletion", () => {
        const first = [1, 2, 3, 4];
        const second = [1, 9, 3];
        const patch = diffObjects({ first: first, second: second });
        const restored = revertObjectPatch({ object: second, patch });
        expect(
            valuesAreEqual({
                first: restored,
                second: first,
                options: {
                    includeNonEnumerable: false,
                    includeSymbols: false,
                },
            }),
        ).toBe(true);
    });

    it("returns undefined for an invalid patch", () => {
        expect(
            revertObjectPatch({ object: { id: 1 }, patch: { kind: "bad" } }),
        ).toBeUndefined();
        expect(revertObjectPatch({ object: [], patch: [] })).toBeUndefined();
    });
});

describe("revertObjectPatch unchanged diffs", () => {
    it("returns the object for an unchanged patch", () => {
        const object = { id: 1 };
        expect(
            revertObjectPatch({ object, patch: { kind: "unchanged" } }),
        ).toBe(object);
    });

    it("keeps an unchanged property while restoring a changed one", () => {
        const patch = diffObjects({
            first: { same: 1, value: 1 },
            second: { same: 1, value: 2 },
        });
        expect(
            revertObjectPatch({ object: { same: 1, value: 2 }, patch }),
        ).toEqual({ same: 1, value: 1 });
    });
});
