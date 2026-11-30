import { describe, expect, it } from "vitest";
import {
    createUnicodeGuard,
    guardText,
    stripHiddenCharacters,
} from "../index.js";

describe("createUnicodeGuard", () => {
    it("binds mode, keep, and normalize without changing the package functions", () => {
        const guard = createUnicodeGuard({ mode: "escape" });
        expect(guard.guardText("a\u200Bb").text).toBe("a<U+200B>b");
        expect(guardText("a\u200Bb").text).toBe("ab");
        expect(guard.stripHiddenCharacters("a\u200Bb")).toBe("ab");
    });

    it("lets a call replace a bound value", () => {
        const guard = createUnicodeGuard({ mode: "detect" });
        expect(guard.guardText("a\u200Bb").text).toBe("a\u200Bb");
        expect(guard.guardText("a\u200Bb", { mode: "strip" }).text).toBe("ab");
    });

    it("ignores an explicit undefined option and keeps the bound default", () => {
        const guard = createUnicodeGuard({ mode: "escape" });
        expect(
            guard.guardText("a\u200Bb", {
                mode: undefined,
            } as unknown as Parameters<typeof guard.guardText>[1]).text,
        ).toBe("a<U+200B>b");
    });

    it("keeps bidi controls from the bound policy and still strips when a call turns them off", () => {
        const guard = createUnicodeGuard({ keep: { bidiControls: true } });
        expect(guard.stripHiddenCharacters("a\u202Eb")).toBe("a\u202Eb");
        expect(
            guard.stripHiddenCharacters("a\u202Eb", {
                keep: { bidiControls: false },
            }),
        ).toBe("ab");
    });

    it("does not share mutable state between instances", () => {
        const keep = { bidiControls: true };
        const first = createUnicodeGuard({ keep });
        const second = createUnicodeGuard();
        keep.bidiControls = false;
        expect(first.stripHiddenCharacters("a\u202Eb")).toBe("a\u202Eb");
        expect(second.stripHiddenCharacters("a\u202Eb")).toBe("ab");
        expect(stripHiddenCharacters("a\u202Eb")).toBe("ab");
    });

    it("overrides each bound keep field from a call", () => {
        const guard = createUnicodeGuard({
            keep: {
                emojiSequences: false,
                joinersInScripts: false,
                directionalMarksInRightToLeftText: false,
                bidiControls: true,
            },
            normalize: false,
        });
        expect(
            guard.stripHiddenCharacters("\u0646\u0627\u0645\u0647\u200C\u0627"),
        ).toBe("\u0646\u0627\u0645\u0647\u0627");
        expect(guard.guardText("ab\u200Ec").text).toBe("abc");
        expect(
            guard.stripHiddenCharacters("\u0645\u200E\u0631", {
                keep: {
                    directionalMarksInRightToLeftText: true,
                    joinersInScripts: true,
                    emojiSequences: true,
                },
            }),
        ).toBe("\u0645\u200E\u0631");
        expect(guard.findHiddenCharacters("a\u202Eb")).toEqual([]);
        expect(guard.hasHiddenCharacters("a\u202Eb")).toBe(false);
    });

    it("binds normalization for strip and guard", () => {
        const guard = createUnicodeGuard({ normalize: "NFC" });
        expect(guard.stripHiddenCharacters("e\u0301\u200B")).toBe("é");
        expect(guard.guardText("e\u0301\u200B").text).toBe("é");
    });

    it("lets a call replace the bound normalization for stripHiddenCharacters", () => {
        const guard = createUnicodeGuard({ normalize: "NFC" });
        expect(guard.stripHiddenCharacters("e\u0301\u200B")).toBe("é");
        expect(
            guard.stripHiddenCharacters("e\u0301\u200B", { normalize: false }),
        ).toBe("e\u0301");
    });

    it("exposes revealHiddenText", () => {
        expect(createUnicodeGuard().revealHiddenText("plain")).toBeUndefined();
    });

    it("does not throw for a lone surrogate", () => {
        const guard = createUnicodeGuard();
        expect(guard.guardText("\uD800").text).toBe("\uD800");
        expect(guard.findHiddenCharacters("\uD800")).toEqual([]);
        expect(guard.hasHiddenCharacters("\uD800")).toBe(false);
        expect(guard.revealHiddenText("\uD800")).toBeUndefined();
    });

    it("throws TypeError for a bad config or a bad call", () => {
        expect(() => createUnicodeGuard([] as unknown as object)).toThrow(
            TypeError,
        );
        expect(() => createUnicodeGuard({ mode: "drop" as "strip" })).toThrow(
            /expected "options.mode" to be/,
        );
        const guard = createUnicodeGuard();
        expect(() => guard.guardText("a", null as unknown as object)).toThrow(
            /expected "options" to be an object/,
        );
        expect(() =>
            guard.findHiddenCharacters("a", 1 as unknown as object),
        ).toThrow(TypeError);
        expect(() =>
            guard.stripHiddenCharacters("a", null as unknown as object),
        ).toThrow(/expected "options" to be an object/);
        expect(() =>
            guard.hasHiddenCharacters("a", 1 as unknown as object),
        ).toThrow(TypeError);
    });
});
