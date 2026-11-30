import { describe, expect, it } from "vitest";
import { getPINCodeRegion, isPINCode } from "../index.js";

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

describe("getPINCodeRegion", () => {
    it("reads the region and the circle", () => {
        expect(getPINCodeRegion("110001")).toEqual({
            region: "Northern",
            circle: "Delhi",
        });
        expect(getPINCodeRegion("110 001")).toEqual({
            region: "Northern",
            circle: "Delhi",
        });
        expect(getPINCodeRegion("160000")?.circle).toBe("Punjab");
        expect(getPINCodeRegion("400000")?.circle).toBe("Maharashtra");
        expect(getPINCodeRegion("500000")).toEqual({
            region: "Southern",
            circle: "Andhra Pradesh",
        });
        expect(getPINCodeRegion("600000")?.circle).toBe("Tamil Nadu");
        expect(getPINCodeRegion("700000")).toEqual({
            region: "Eastern",
            circle: "West Bengal",
        });
        expect(getPINCodeRegion("800000")?.circle).toBe("Bihar and Jharkhand");
        expect(getPINCodeRegion("900001")).toEqual({
            region: "Army Postal Service",
            circle: "Army Postal Service",
        });
        expect(getPINCodeRegion("990000")?.circle).toBe("Army Postal Service");
    });

    it("leaves the circle empty when the first two digits are not in the table", () => {
        expect(getPINCodeRegion("100000")).toEqual({
            region: "Northern",
            circle: undefined,
        });
        expect(getPINCodeRegion("290000")).toEqual({
            region: "Northern",
            circle: undefined,
        });
        expect(getPINCodeRegion("350000")?.circle).toBeUndefined();
        expect(getPINCodeRegion("540000")?.region).toBe("Southern");
        expect(getPINCodeRegion("650000")?.circle).toBeUndefined();
        expect(getPINCodeRegion("860000")?.region).toBe("Eastern");
    });

    it("returns undefined for an invalid PIN", () => {
        expect(getPINCodeRegion("070001")).toBeUndefined();
        expect(getPINCodeRegion("700-001")).toBeUndefined();
        expect(getPINCodeRegion(null)).toBeUndefined();
    });
});
