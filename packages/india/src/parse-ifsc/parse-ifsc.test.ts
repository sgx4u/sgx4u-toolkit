import { describe, expect, it } from "vitest";
import { isIfsc, parseIfsc } from "../index.js";

describe("parseIfsc", () => {
    it("reads the bank code and the branch code", () => {
        expect(parseIfsc(" abcd0123456 ")).toEqual({
            ifsc: "ABCD0123456",
            bankCode: "ABCD",
            branchCode: "123456",
        });
        expect(isIfsc("ABCD0ABC123")).toBe(true);
    });

    it("rejects a letter in the fifth position and a bad length", () => {
        expect(parseIfsc("ABCDO123456")).toBeUndefined();
        expect(parseIfsc("ABCD012345")).toBeUndefined();
        expect(parseIfsc("ABCD01234567")).toBeUndefined();
        expect(parseIfsc("AB1D0123456")).toBeUndefined();
        expect(parseIfsc("")).toBeUndefined();
        expect(isIfsc("ABCDO123456")).toBe(false);
    });

    it("returns undefined for a non-string and agrees with isIfsc", () => {
        for (const value of [null, undefined, 1, {}, "ABCD0123456", "nope"]) {
            expect(isIfsc(value)).toBe(parseIfsc(value) !== undefined);
        }
    });
});
