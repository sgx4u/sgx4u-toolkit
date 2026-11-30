import { describe, expect, it } from "vitest";
import { isIndianMobileNumber, normalizeIndianMobileNumber } from "../index.js";

describe("normalizeIndianMobileNumber", () => {
    it("returns +91 and ten digits for each accepted prefix", () => {
        expect(normalizeIndianMobileNumber("9876543210")).toBe("+919876543210");
        expect(normalizeIndianMobileNumber("09876543210")).toBe(
            "+919876543210",
        );
        expect(normalizeIndianMobileNumber("919876543210")).toBe(
            "+919876543210",
        );
        expect(normalizeIndianMobileNumber("+919876543210")).toBe(
            "+919876543210",
        );
        expect(normalizeIndianMobileNumber("+91 98765 43210")).toBe(
            "+919876543210",
        );
        expect(normalizeIndianMobileNumber("+91-98765-43210")).toBe(
            "+919876543210",
        );
        expect(normalizeIndianMobileNumber(" 0 98765-43210 ")).toBe(
            "+919876543210",
        );
        expect(normalizeIndianMobileNumber("91 98765 43210")).toBe(
            "+919876543210",
        );
        expect(isIndianMobileNumber("6123456789")).toBe(true);
    });

    it("is idempotent and agrees with isIndianMobileNumber", () => {
        const normalized = normalizeIndianMobileNumber("98765 43210");
        expect(normalizeIndianMobileNumber(normalized)).toBe(normalized);
        expect(isIndianMobileNumber(normalized)).toBe(true);
        expect(isIndianMobileNumber("9876543210")).toBe(
            normalizeIndianMobileNumber("9876543210") !== undefined,
        );
    });

    it("rejects a bad prefix, a double separator, and a non-string", () => {
        expect(normalizeIndianMobileNumber("+9876543210")).toBeUndefined();
        expect(normalizeIndianMobileNumber("+91 09876543210")).toBeUndefined();
        expect(normalizeIndianMobileNumber("5876543210")).toBeUndefined();
        expect(normalizeIndianMobileNumber("98765a43210")).toBeUndefined();
        expect(normalizeIndianMobileNumber("+91 98765a43210")).toBeUndefined();
        expect(normalizeIndianMobileNumber("-9876543210")).toBeUndefined();
        expect(normalizeIndianMobileNumber("9876543210-")).toBeUndefined();
        expect(normalizeIndianMobileNumber("98765--43210")).toBeUndefined();
        expect(normalizeIndianMobileNumber("98765  43210")).toBeUndefined();
        expect(normalizeIndianMobileNumber("987654321")).toBeUndefined();
        expect(normalizeIndianMobileNumber("009876543210")).toBeUndefined();
        expect(normalizeIndianMobileNumber("98765432101")).toBeUndefined();
        expect(normalizeIndianMobileNumber("")).toBeUndefined();
        expect(normalizeIndianMobileNumber("+91")).toBeUndefined();
        expect(isIndianMobileNumber("5876543210")).toBe(false);
        for (const value of [null, undefined, 9876543210, {}, []]) {
            expect(normalizeIndianMobileNumber(value)).toBeUndefined();
            expect(isIndianMobileNumber(value)).toBe(false);
        }
    });
});
