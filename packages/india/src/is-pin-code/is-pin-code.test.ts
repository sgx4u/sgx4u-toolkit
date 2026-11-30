import { describe, expect, it } from "vitest";
import { isPINCode } from "../index.js";

describe("isPINCode", () => {
    it("accepts six digits and one space between the halves", () => {
        expect(isPINCode("700001")).toBe(true);
        expect(isPINCode("700 001")).toBe(true);
        expect(isPINCode("  110001  ")).toBe(true);
    });

    it("rejects a leading zero, a bad length, and any other separator", () => {
        expect(isPINCode("070001")).toBe(false);
        expect(isPINCode("7000011")).toBe(false);
        expect(isPINCode("700  001")).toBe(false);
        expect(isPINCode("700-001")).toBe(false);
        expect(isPINCode("700 001 ")).toBe(true);
        expect(isPINCode("")).toBe(false);
    });

    it("returns false for a non-string", () => {
        for (const value of [null, undefined, 700001, {}, []]) {
            expect(isPINCode(value)).toBe(false);
        }
    });
});

