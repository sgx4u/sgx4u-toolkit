import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { estimateTokenCount } from "../index.js";

describe("estimateTokenCount", () => {
    it("returns 0 for an empty string", () => {
        expect(estimateTokenCount("")).toBe(0);
    });

    it("rounds a partial group of ASCII characters up", () => {
        expect(estimateTokenCount("a")).toBe(1);
        expect(estimateTokenCount("ab")).toBe(1);
        expect(estimateTokenCount("abc")).toBe(1);
        expect(estimateTokenCount("abcd")).toBe(1);
        expect(estimateTokenCount("abcde")).toBe(2);
    });

    it("counts hello as two tokens", () => {
        expect(estimateTokenCount("hello")).toBe(2);
    });

    it("counts one non-ASCII code point as one token", () => {
        expect(estimateTokenCount("ह")).toBe(1);
        expect(estimateTokenCount("🙂")).toBe(1);
    });

    it("counts a surrogate pair once, not as two UTF-16 units", () => {
        const emoji = "🙂";
        expect(emoji.length).toBe(2);
        expect(estimateTokenCount(emoji)).toBe(1);
    });

    it("adds ASCII quarters and non-ASCII code points before rounding", () => {
        expect(estimateTokenCount("hello🙂")).toBe(3);
        expect(estimateTokenCount("abcd🙂")).toBe(2);
    });

    it("counts every code point in a multi-code-point grapheme", () => {
        const family = "👨‍👩‍👧‍👦";
        const codePointCount = [...family].length;
        expect(codePointCount).toBeGreaterThan(1);
        expect(estimateTokenCount(family)).toBe(codePointCount);
    });

    it("is at least 1 for every non-empty string", () => {
        expect(estimateTokenCount(" ")).toBe(1);
        expect(estimateTokenCount("\n")).toBe(1);
        expect(estimateTokenCount("বাংলা")).toBeGreaterThanOrEqual(1);
    });

    it("does not decrease when text is appended", () => {
        const steps = ["", "a", "ab", "ab ", "ab c", "ab c🙂", "ab c🙂d"];
        const counts = steps.map((step) => estimateTokenCount(step));
        for (let index = 1; index < counts.length; index++) {
            const previous = counts[index - 1] ?? 0;
            const current = counts[index] ?? 0;
            expect(current).toBeGreaterThanOrEqual(previous);
        }
    });

    it("stays at least 1 for non-empty text and never decreases when text is appended", () => {
        fc.assert(
            fc.property(
                fc.string({ maxLength: 24 }),
                fc.string({ maxLength: 12 }),
                (prefix, suffix) => {
                    const combined = `${prefix}${suffix}`;
                    const prefixCount = estimateTokenCount(prefix);
                    const combinedCount = estimateTokenCount(combined);
                    expect(combinedCount).toBeGreaterThanOrEqual(prefixCount);
                    if (prefix.length > 0) {
                        expect(prefixCount).toBeGreaterThanOrEqual(1);
                    }
                    if (combined.length > 0) {
                        expect(combinedCount).toBeGreaterThanOrEqual(1);
                    }
                    expect(estimateTokenCount(prefix)).toBe(prefixCount);
                },
            ),
            { numRuns: 40 },
        );
    });

    it("throws TypeError when text is not a string", () => {
        expect(() =>
            estimateTokenCount(undefined as unknown as string),
        ).toThrow(TypeError);
        expect(() =>
            estimateTokenCount(undefined as unknown as string),
        ).toThrow(/text must be a string/);
    });
});
