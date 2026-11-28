import { describe, expect, it } from "vitest";
import { formatHexadecimal } from "../index.js";

describe("formatHexadecimal", () => {
    it("covers the documented behavior", () => {
        expect(formatHexadecimal({ value: 255 })).toBe("0xff");
        expect(formatHexadecimal({ value: 255, uppercase: true })).toBe("0xFF");
    });
});

describe("formatHexadecimal uppercase", () => {
    it.each([
        {
            scenario: "a prefixed positive value",
            value: 255,
            options: { uppercase: true },
            expected: "0xFF",
        },
        {
            scenario: "a prefixed negative value",
            value: -255,
            options: { uppercase: true },
            expected: "-0xFF",
        },
        {
            scenario: "an unprefixed value",
            value: 255,
            options: { uppercase: true, prefix: false },
            expected: "FF",
        },
        {
            scenario: "an unprefixed negative value",
            value: -255,
            options: { uppercase: true, prefix: false },
            expected: "-FF",
        },
        {
            scenario: "a padded value",
            value: 10,
            options: { uppercase: true, prefix: false, minimumDigits: 4 },
            expected: "000A",
        },
        {
            scenario: "uppercase explicitly off",
            value: 255,
            options: { uppercase: false },
            expected: "0xff",
        },
    ])("formats $scenario", ({ value, options, expected }) => {
        expect(formatHexadecimal({ value, ...options })).toBe(expected);
    });

    it("returns undefined for a non-integer even when uppercase is set", () => {
        expect(
            formatHexadecimal({ value: 1.5, uppercase: true }),
        ).toBeUndefined();
    });
});
