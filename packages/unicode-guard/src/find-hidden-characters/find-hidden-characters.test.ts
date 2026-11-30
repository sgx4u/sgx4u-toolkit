import { describe, expect, it } from "vitest";
import { findHiddenCharacters, guardText } from "../index.js";

describe("findHiddenCharacters", () => {
    it("lists the characters a default strip would remove", () => {
        expect(findHiddenCharacters("a\u200Bb\u0000")).toEqual(
            guardText("a\u200Bb\u0000").removed,
        );
    });

    it("returns an empty list when nothing is hidden", () => {
        expect(findHiddenCharacters("ok")).toEqual([]);
        expect(findHiddenCharacters("")).toEqual([]);
    });

    it("honors a keep policy", () => {
        expect(
            findHiddenCharacters("a\u202Eb", { keep: { bidiControls: true } }),
        ).toEqual([]);
    });

    it("does not throw for a lone surrogate", () => {
        expect(findHiddenCharacters("\uD800")).toEqual([]);
    });

    it("throws TypeError for a non-string or a bad options object", () => {
        expect(() => findHiddenCharacters(null as unknown as string)).toThrow(
            TypeError,
        );
        expect(() =>
            findHiddenCharacters("a", [] as unknown as object),
        ).toThrow(/findHiddenCharacters: expected "options" to be an object/);
    });
});
