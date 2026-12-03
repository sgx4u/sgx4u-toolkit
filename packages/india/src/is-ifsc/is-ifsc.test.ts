import { describe, expect, it } from "vitest";
import { isIfsc, parseIfsc } from "../index.js";

describe("isIfsc", () => {
    it("accepts four letters, a zero, and six alphanumerics in either case", () => {
        expect(isIfsc("SBIN0125620")).toBe(true);
        expect(isIfsc(" sbin0a2b3c4 ")).toBe(true);
    });

    it("rejects the letter O in the fifth place and a wrong length", () => {
        expect(isIfsc("SBINO125620")).toBe(false);
        expect(isIfsc("SBIN012562")).toBe(false);
        expect(isIfsc("SBIN01256200")).toBe(false);
        expect(isIfsc("SBI10125620")).toBe(false);
    });

    it("rejects a non-ASCII letter that would uppercase to an ASCII one", () => {
        // "\u017f" is the long s, "\u0131" the dotless i.
        expect(isIfsc("\u017fBIN0125620")).toBe(false);
        expect(isIfsc("\u0131CIC0000001")).toBe(false);
        expect(parseIfsc("\u017fBIN0125620")).toBeUndefined();
        expect(isIfsc("SBIN0\u017f25620")).toBe(false);
    });

    it("returns false for a non-string", () => {
        expect(isIfsc(undefined)).toBe(false);
        expect(isIfsc(1250125620)).toBe(false);
    });
});
