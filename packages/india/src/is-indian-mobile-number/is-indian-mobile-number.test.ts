import fc from "fast-check";
import { describe, expect, it } from "vitest";
import { isIndianMobileNumber, normalizeIndianMobileNumber } from "../index.js";

const propertyParameters = { numRuns: 300, seed: 20_261_203 };

/**
 * The rule written as regular expressions, with no scanner: digit groups
 * split by one space or hyphen, an optional `+91` or `91` or `0` prefix, and
 * ten subscriber digits that start with 6 to 9.
 */
function readByPattern(value: string): string | undefined {
    const trimmed = value.trim();
    const groups = /^\d+(?:[ -]\d+)*$/;
    const subscriber = /^[6-9]\d{9}$/;
    const strip = (text: string) => text.replace(/[ -]/g, "");

    if (trimmed.startsWith("+")) {
        if (!trimmed.startsWith("+91")) return undefined;
        const rest = trimmed.slice(3).replace(/^[ -]/, "");
        if (!groups.test(rest)) return undefined;
        return subscriber.test(strip(rest)) ? `+91${strip(rest)}` : undefined;
    }
    if (!groups.test(trimmed)) return undefined;
    const digits = strip(trimmed);
    if (subscriber.test(digits)) return `+91${digits}`;
    if (/^0[6-9]\d{9}$/.test(digits)) return `+91${digits.slice(1)}`;
    if (/^91[6-9]\d{9}$/.test(digits)) return `+91${digits.slice(2)}`;
    return undefined;
}

const prefix = fc.constantFrom("", "+91", "91", "0", "+91 ", "+91-", "+", " ");
const piece = fc.constantFrom(
    "9",
    "8",
    "7",
    "6",
    "5",
    "1",
    "0",
    "98",
    "765",
    " ",
    "-",
    "  ",
    "\u00a0",
    "x",
);
const candidate = fc
    .tuple(prefix, fc.array(piece, { maxLength: 14 }))
    .map(([start, pieces]) => start + pieces.join(""));

describe("isIndianMobileNumber", () => {
    it("accepts the documented prefixes and separators", () => {
        for (const value of [
            "9876543210",
            "+919876543210",
            "919876543210",
            "09876543210",
            " +91 98765 43210 ",
            "98765-43210",
            "+91-98765-43210",
        ]) {
            expect(isIndianMobileNumber(value), value).toBe(true);
        }
    });

    it("rejects a short or unprefixed number, a bad first digit, and stray separators", () => {
        for (const value of [
            "",
            "5876543210",
            "987654321",
            "98765432100",
            "91987654321",
            "+9876543210",
            "+91  9876543210",
            "98765 -43210",
            "98765-43210-",
            "-9876543210",
            "98765x43210",
        ]) {
            expect(isIndianMobileNumber(value), value).toBe(false);
        }
    });

    it("returns false for a non-string", () => {
        expect(isIndianMobileNumber(9_876_543_210)).toBe(false);
        expect(isIndianMobileNumber(undefined)).toBe(false);
    });

    it("agrees with the same rule written as regular expressions", () => {
        fc.assert(
            fc.property(candidate, (value) => {
                expect(normalizeIndianMobileNumber(value)).toBe(
                    readByPattern(value),
                );
                expect(isIndianMobileNumber(value)).toBe(
                    readByPattern(value) !== undefined,
                );
            }),
            propertyParameters,
        );
    });
});
