import { describe, expect, it } from "vitest";
import { isAadhaar, isPan, isUpiId } from "../index.js";
import {
    GstinSchema,
    IfscSchema,
    PanSchema,
    PinCodeSchema,
    UpiIdSchema,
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
        expect(validate(PanSchema, "abcpd1234f")).toEqual({
            value: "ABCPD1234F",
        });
        expect(validate(GstinSchema, "27abcpd1234f1zc")).toEqual({
            value: "27ABCPD1234F1ZC",
        });
        expect(validate(IfscSchema, "abcd0123456")).toEqual({
            value: "ABCD0123456",
        });
        expect(validate(UpiIdSchema, " sample.user@oksbi ")).toEqual({
            value: "sample.user@oksbi",
        });
        expect(validate(PinCodeSchema, "700 001")).toEqual({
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
        expect(validate(PanSchema, "ABCDD1234F")).toEqual({
            issues: [{ message: "Expected a valid PAN." }],
        });
        expect(validate(GstinSchema, "99ABCPD1234F1ZC")).toEqual({
            issues: [{ message: "Expected a valid GSTIN." }],
        });
        expect(validate(IfscSchema, "ABCDO123456")).toEqual({
            issues: [{ message: "Expected a valid IFSC." }],
        });
        expect(validate(UpiIdSchema, "user@gmail.com")).toEqual({
            issues: [{ message: "Expected a valid UPI ID." }],
        });
        expect(validate(PinCodeSchema, "070001")).toEqual({
            issues: [{ message: "Expected a valid PIN code." }],
        });
        expect(validate(indianMobileNumberSchema, "5876543210")).toEqual({
            issues: [{ message: "Expected a valid Indian mobile number." }],
        });
        expect("value" in validate(aadhaarSchema, "234123412346")).toBe(
            isAadhaar("234123412346"),
        );
        expect("value" in validate(PanSchema, "ABCDD1234F")).toBe(
            isPan("ABCDD1234F"),
        );
        expect("value" in validate(UpiIdSchema, "user@gmail.com")).toBe(
            isUpiId("user@gmail.com"),
        );
    });

    it("does not throw for a non-string", () => {
        expect(validate(aadhaarSchema, null)).toEqual({
            issues: [{ message: "Expected a valid Aadhaar number." }],
        });
    });

    it("returns one issue for a non-string on every schema", () => {
        expect(validate(PanSchema, 123)).toEqual({
            issues: [{ message: "Expected a valid PAN." }],
        });
        expect(validate(GstinSchema, undefined)).toEqual({
            issues: [{ message: "Expected a valid GSTIN." }],
        });
        expect(validate(IfscSchema, {})).toEqual({
            issues: [{ message: "Expected a valid IFSC." }],
        });
        expect(validate(UpiIdSchema, true)).toEqual({
            issues: [{ message: "Expected a valid UPI ID." }],
        });
        expect(validate(PinCodeSchema, 700001)).toEqual({
            issues: [{ message: "Expected a valid PIN code." }],
        });
        expect(validate(indianMobileNumberSchema, ["9876543210"])).toEqual({
            issues: [{ message: "Expected a valid Indian mobile number." }],
        });
    });
});
