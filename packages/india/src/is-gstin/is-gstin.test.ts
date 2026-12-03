import { describe, expect, it } from "vitest";
import { isGSTIN, parseGSTIN } from "../index.js";

describe("isGSTIN", () => {
    it("accepts a GSTIN with a valid check character in either case", () => {
        expect(isGSTIN("27AAPFU0939F1ZV")).toBe(true);
        expect(isGSTIN(" 27aapfu0939f1zv ")).toBe(true);
    });

    it("rejects a wrong check character, state code, or shape", () => {
        expect(isGSTIN("27AAPFU0939F1ZW")).toBe(false);
        expect(isGSTIN("28AAPFU0939F1ZV")).toBe(false);
        expect(isGSTIN("27AAPFU0939F1YV")).toBe(false);
        expect(isGSTIN("27AAPFU0939F0ZV")).toBe(false);
        expect(isGSTIN("27AAPFU0939F1Z")).toBe(false);
    });

    it("rejects a non-ASCII letter that would uppercase to an ASCII one", () => {
        // These two are valid with `S` and `I`. The long s `\u017f` uppercases
        // to `S` and the dotless i `\u0131` to `I`, so only an ASCII-only
        // match tells them apart.
        expect(isGSTIN("27AAPFS0939F1ZX")).toBe(true);
        expect(isGSTIN("27AAPF\u017f0939F1ZX")).toBe(false);
        expect(isGSTIN("27AAPFU0939I1ZO")).toBe(true);
        expect(isGSTIN("27AAPFU0939\u01311ZO")).toBe(false);
        expect(parseGSTIN("27AAPF\u017f0939F1ZX")).toBeUndefined();
    });

    it("returns false for a non-string", () => {
        expect(isGSTIN(undefined)).toBe(false);
        expect(isGSTIN(27)).toBe(false);
    });
});
