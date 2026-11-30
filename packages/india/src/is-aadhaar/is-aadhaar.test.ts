import { describe, expect, it } from "vitest";
import { isAadhaar, maskAadhaar } from "../index.js";

const notStrings = [
    undefined,
    null,
    0,
    234123412346,
    true,
    false,
    {},
    [],
    1n,
    Symbol("234123412346"),
];

describe("isAadhaar", () => {
    it("accepts a Verhoeff-valid number, including 4-4-4 groups", () => {
        expect(isAadhaar("234123412346")).toBe(true);
        expect(isAadhaar("2341 2341 2346")).toBe(true);
        expect(isAadhaar("2341-2341-2346")).toBe(true);
        expect(isAadhaar("  234123412346  ")).toBe(true);
        expect(isAadhaar("512345678903")).toBe(true);
        expect(isAadhaar("999999999999")).toBe(true);
        expect(isAadhaar("200000000009")).toBe(true);
    });

    it("rejects a bad check digit, a first digit below 2, and a bad shape", () => {
        expect(isAadhaar("234123412347")).toBe(false);
        expect(isAadhaar("134123412342")).toBe(false);
        expect(isAadhaar("012345678906")).toBe(false);
        expect(isAadhaar("2341 2341-2346")).toBe(false);
        expect(isAadhaar("2341  2341 2346")).toBe(false);
        expect(isAadhaar("23412341234")).toBe(false);
        expect(isAadhaar("2341234123467")).toBe(false);
        expect(isAadhaar("")).toBe(false);
        expect(isAadhaar("XXXX XXXX 2346")).toBe(false);
    });

    it("returns false for a non-string and does not throw", () => {
        for (const value of notStrings) {
            expect(isAadhaar(value)).toBe(false);
        }
    });

    it("does not change the input", () => {
        const value = " 2341-2341-2346 ";
        expect(isAadhaar(value)).toBe(true);
        expect(value).toBe(" 2341-2341-2346 ");
    });
});

describe("maskAadhaar", () => {
    it("keeps the last four digits in the UIDAI mask", () => {
        expect(maskAadhaar("234123412346")).toBe("XXXX XXXX 2346");
        expect(maskAadhaar("2341-2341-2346")).toBe("XXXX XXXX 2346");
        expect(maskAadhaar(" 2341 2341 2346 ")).toBe("XXXX XXXX 2346");
    });

    it("returns undefined for an invalid number", () => {
        expect(maskAadhaar("234123412347")).toBeUndefined();
        expect(maskAadhaar("134123412342")).toBeUndefined();
        expect(maskAadhaar("not-an-aadhaar")).toBeUndefined();
        for (const value of notStrings) {
            expect(maskAadhaar(value)).toBeUndefined();
        }
    });
});
