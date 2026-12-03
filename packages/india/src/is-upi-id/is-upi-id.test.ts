import { describe, expect, it } from "vitest";
import { isUpiId } from "../index.js";

describe("isUpiId", () => {
    it("accepts a local part and a letter handle", () => {
        expect(isUpiId("sample.user@oksbi")).toBe(true);
        expect(isUpiId("a.b-c_d1@OkSbi")).toBe(true);
        expect(isUpiId(" ab@ok ")).toBe(true);
        expect(isUpiId(`${"a".repeat(256)}@${"b".repeat(64)}`)).toBe(true);
    });

    it("rejects an email address, a short part, and a second @", () => {
        expect(isUpiId("user@gmail.com")).toBe(false);
        expect(isUpiId("ab@ok.sbi")).toBe(false);
        expect(isUpiId("a@ok")).toBe(false);
        expect(isUpiId("ab@o")).toBe(false);
        expect(isUpiId("ab@@ok")).toBe(false);
        expect(isUpiId("ab@ok1")).toBe(false);
        expect(isUpiId(`${"a".repeat(257)}@ok`)).toBe(false);
        expect(isUpiId(`ab@${"b".repeat(65)}`)).toBe(false);
        expect(isUpiId("")).toBe(false);
        expect(isUpiId("sample.user")).toBe(false);
    });

    it("returns false for a non-string and does not throw", () => {
        for (const value of [null, undefined, 1, true, {}, [], 1n]) {
            expect(isUpiId(value)).toBe(false);
        }
    });
});
