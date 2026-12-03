import { describe, expect, it } from "vitest";
import { isIFSC, parseIFSC } from "../index.js";

describe("isIFSC", () => {
    it("accepts four letters, a zero, and six alphanumerics in either case", () => {
        expect(isIFSC("SBIN0125620")).toBe(true);
        expect(isIFSC(" sbin0a2b3c4 ")).toBe(true);
    });

    it("rejects the letter O in the fifth place and a wrong length", () => {
        expect(isIFSC("SBINO125620")).toBe(false);
        expect(isIFSC("SBIN012562")).toBe(false);
        expect(isIFSC("SBIN01256200")).toBe(false);
        expect(isIFSC("SBI10125620")).toBe(false);
    });

    it("rejects a non-ASCII letter that would uppercase to an ASCII one", () => {
        // "\u017f" is the long s, "\u0131" the dotless i.
        expect(isIFSC("\u017fBIN0125620")).toBe(false);
        expect(isIFSC("\u0131CIC0000001")).toBe(false);
        expect(parseIFSC("\u017fBIN0125620")).toBeUndefined();
        expect(isIFSC("SBIN0\u017f25620")).toBe(false);
    });

    it("returns false for a non-string", () => {
        expect(isIFSC(undefined)).toBe(false);
        expect(isIFSC(1250125620)).toBe(false);
    });
});
