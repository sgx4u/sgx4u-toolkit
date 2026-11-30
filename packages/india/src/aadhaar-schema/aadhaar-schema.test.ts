import { describe, expect, it } from "vitest";
import { isAadhaar, isPAN, isUPIID } from "../index.js";
import {
    GSTINSchema,
    IFSCSchema,
    PANSchema,
    PINCodeSchema,
    UPIIDSchema,
    aadhaarSchema,
    indianMobileNumberSchema,
} from "../schema/index.js";
import type { StandardSchemaV1 } from "../schema/index.js";

function validate(
    schema: StandardSchemaV1<unknown, string>,
    value: unknown,
): StandardSchemaV1.Result<string> {
    const result = schema["~standard"].validate(value);
    if (result instanceof Promise) {
        throw new Error("validate returned a promise");
    }
    return result;
}

describe("identifier schemas", () => {
    it("returns the normalized value for a valid input", () => {
        expect(aadhaarSchema["~standard"].version).toBe(1);
        expect(aadhaarSchema["~standard"].vendor).toBe("sgx4u");
        expect(validate(aadhaarSchema, "2341 2341 2346")).toEqual({
            value: "234123412346",
        });
        expect(validate(PANSchema, "abcpd1234f")).toEqual({
            value: "ABCPD1234F",
        });
        expect(validate(GSTINSchema, "27abcpd1234f1zc")).toEqual({
            value: "27ABCPD1234F1ZC",
        });
        expect(validate(IFSCSchema, "abcd0123456")).toEqual({
            value: "ABCD0123456",
        });
        expect(validate(UPIIDSchema, " sample.user@oksbi ")).toEqual({
            value: "sample.user@oksbi",
        });
        expect(validate(PINCodeSchema, "700 001")).toEqual({
            value: "700001",
        });
        expect(validate(indianMobileNumberSchema, "09876543210")).toEqual({
            value: "+919876543210",
        });
    });

    it("returns one issue for an invalid input and agrees with the checks", () => {
        expect(validate(aadhaarSchema, "234123412347")).toEqual({
            issues: [{ message: "Expected a valid Aadhaar number." }],
        });
        expect(validate(PANSchema, "ABCDD1234F")).toEqual({
            issues: [{ message: "Expected a valid PAN." }],
        });
        expect(validate(GSTINSchema, "99ABCPD1234F1ZC")).toEqual({
            issues: [{ message: "Expected a valid GSTIN." }],
        });
        expect(validate(IFSCSchema, "ABCDO123456")).toEqual({
            issues: [{ message: "Expected a valid IFSC." }],
        });
        expect(validate(UPIIDSchema, "user@gmail.com")).toEqual({
            issues: [{ message: "Expected a valid UPI ID." }],
        });
        expect(validate(PINCodeSchema, "070001")).toEqual({
            issues: [{ message: "Expected a valid PIN code." }],
        });
        expect(validate(indianMobileNumberSchema, "5876543210")).toEqual({
            issues: [{ message: "Expected a valid Indian mobile number." }],
        });
        expect("value" in validate(aadhaarSchema, "234123412346")).toBe(
            isAadhaar("234123412346"),
        );
        expect("value" in validate(PANSchema, "ABCDD1234F")).toBe(
            isPAN("ABCDD1234F"),
        );
        expect("value" in validate(UPIIDSchema, "user@gmail.com")).toBe(
            isUPIID("user@gmail.com"),
        );
    });

    it("does not throw for a non-string", () => {
        expect(validate(aadhaarSchema, null)).toEqual({
            issues: [{ message: "Expected a valid Aadhaar number." }],
        });
    });

    it("returns one issue for a non-string on every schema", () => {
        expect(validate(PANSchema, 123)).toEqual({
            issues: [{ message: "Expected a valid PAN." }],
        });
        expect(validate(GSTINSchema, undefined)).toEqual({
            issues: [{ message: "Expected a valid GSTIN." }],
        });
        expect(validate(IFSCSchema, {})).toEqual({
            issues: [{ message: "Expected a valid IFSC." }],
        });
        expect(validate(UPIIDSchema, true)).toEqual({
            issues: [{ message: "Expected a valid UPI ID." }],
        });
        expect(validate(PINCodeSchema, 700001)).toEqual({
            issues: [{ message: "Expected a valid PIN code." }],
        });
        expect(validate(indianMobileNumberSchema, ["9876543210"])).toEqual({
            issues: [{ message: "Expected a valid Indian mobile number." }],
        });
    });
});
