import { describe, expect, it } from "vitest";
import { isIFSC, parseIFSC } from "../index.js";

describe("parseIFSC", () => {
    it("reads the bank code and the branch code", () => {
        expect(parseIFSC(" abcd0123456 ")).toEqual({
            IFSC: "ABCD0123456",
            bankCode: "ABCD",
            branchCode: "123456",
        });
        expect(isIFSC("ABCD0ABC123")).toBe(true);
    });

    it("rejects a letter in the fifth position and a bad length", () => {
        expect(parseIFSC("ABCDO123456")).toBeUndefined();
        expect(parseIFSC("ABCD012345")).toBeUndefined();
        expect(parseIFSC("ABCD01234567")).toBeUndefined();
        expect(parseIFSC("AB1D0123456")).toBeUndefined();
        expect(parseIFSC("")).toBeUndefined();
        expect(isIFSC("ABCDO123456")).toBe(false);
    });

    it("returns undefined for a non-string and agrees with isIFSC", () => {
        for (const value of [null, undefined, 1, {}, "ABCD0123456", "nope"]) {
            expect(isIFSC(value)).toBe(parseIFSC(value) !== undefined);
        }
    });
});
