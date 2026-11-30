import { describe, expect, it } from "vitest";
import { hasHiddenCharacters } from "../index.js";

describe("hasHiddenCharacters", () => {
    it("reports whether a default strip would remove anything", () => {
        expect(hasHiddenCharacters("a\u200Bb")).toBe(true);
        expect(hasHiddenCharacters("plain")).toBe(false);
        expect(hasHiddenCharacters("")).toBe(false);
        expect(hasHiddenCharacters("👨‍👩‍👧‍👦")).toBe(false);
    });

    it("treats a kept bidi control as not hidden", () => {
        expect(
            hasHiddenCharacters("a\u202Eb", { keep: { bidiControls: true } }),
        ).toBe(false);
    });

    it("does not throw for a lone surrogate", () => {
        expect(hasHiddenCharacters("\uD800")).toBe(false);
    });

    it("throws TypeError for a non-string", () => {
        expect(() =>
            hasHiddenCharacters(undefined as unknown as string),
        ).toThrow(TypeError);
    });
});
