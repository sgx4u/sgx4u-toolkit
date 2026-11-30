import { describe, expect, it } from "vitest";
import { isUPIID } from "../index.js";

describe("isUPIID", () => {
    it("accepts a local part and a letter handle", () => {
        expect(isUPIID("sample.user@oksbi")).toBe(true);
        expect(isUPIID("a.b-c_d1@OkSbi")).toBe(true);
        expect(isUPIID(" ab@ok ")).toBe(true);
        expect(isUPIID(`${"a".repeat(256)}@${"b".repeat(64)}`)).toBe(true);
    });

    it("rejects an email address, a short part, and a second @", () => {
        expect(isUPIID("user@gmail.com")).toBe(false);
        expect(isUPIID("ab@ok.sbi")).toBe(false);
        expect(isUPIID("a@ok")).toBe(false);
        expect(isUPIID("ab@o")).toBe(false);
        expect(isUPIID("ab@@ok")).toBe(false);
        expect(isUPIID("ab@ok1")).toBe(false);
        expect(isUPIID(`${"a".repeat(257)}@ok`)).toBe(false);
        expect(isUPIID(`ab@${"b".repeat(65)}`)).toBe(false);
        expect(isUPIID("")).toBe(false);
        expect(isUPIID("sample.user")).toBe(false);
    });

    it("returns false for a non-string and does not throw", () => {
        for (const value of [null, undefined, 1, true, {}, [], 1n]) {
            expect(isUPIID(value)).toBe(false);
        }
    });
});
