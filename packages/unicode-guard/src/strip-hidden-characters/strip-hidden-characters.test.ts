import { describe, expect, it } from "vitest";
import { stripHiddenCharacters } from "../index.js";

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
        ).toThrow(/normalize must be/);
    });
});
