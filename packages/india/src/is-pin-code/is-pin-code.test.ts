import { describe, expect, it } from "vitest";
import { isPinCode } from "../index.js";

describe("isPinCode", () => {
    it("accepts six digits and one space between the halves", () => {
        expect(isPinCode("700001")).toBe(true);
        expect(isPinCode("700 001")).toBe(true);
        expect(isPinCode("  110001  ")).toBe(true);
    });

    it("rejects a leading zero, a bad length, and any other separator", () => {
        expect(isPinCode("070001")).toBe(false);
        expect(isPinCode("7000011")).toBe(false);
        expect(isPinCode("700  001")).toBe(false);
        expect(isPinCode("700-001")).toBe(false);
        expect(isPinCode("700 001 ")).toBe(true);
        expect(isPinCode("")).toBe(false);
    });

    it("returns false for a non-string", () => {
        for (const value of [null, undefined, 700001, {}, []]) {
            expect(isPinCode(value)).toBe(false);
        }
    });
});
