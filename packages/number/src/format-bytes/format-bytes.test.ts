import { describe, expect, it } from "vitest";
import { formatBytes } from "../index.js";

describe("formatBytes", () => {
    it("covers the documented behavior", () => {
        expect(formatBytes({ value: 1340, locale: "en-US" })).toContain("1.34");
        expect(
            formatBytes({ value: 1024, standard: "IEC", locale: "en-US" }),
        ).toMatch(/KiB|kibibyte/i);
        expect(
            formatBytes({ value: 1000, bits: true, locale: "en-US" }),
        ).toMatch(/kbit|kb/i);
        expect(
            formatBytes({
                value: 1024,
                bits: true,
                standard: "IEC",
                locale: "en-US",
            }),
        ).toBe("1 Kibit");
        expect(
            formatBytes({ value: 5, signed: true, locale: "en-US" }),
        ).toContain("+");
        expect(formatBytes({ value: Number.NaN })).toBeUndefined();
    });
});

describe("formatBytes fraction digits", () => {
    it("limits the fraction digits", () => {
        expect(
            formatBytes({
                value: 1234567,
                locale: "en-US",
                maximumFractionDigits: 0,
            }),
        ).toBe("1 MB");
        expect(
            formatBytes({
                value: 1234567,
                locale: "en-US",
                maximumFractionDigits: 3,
            }),
        ).toBe("1.235 MB");
    });
});

describe("formatBytes signs, standards, and fallbacks", () => {
    it.each([
        {
            scenario: "a negative SI size",
            value: -1500,
            options: {},
            expected: "-1.5 kB",
        },
        {
            scenario: "a positive signed SI size",
            value: 1500,
            options: { signed: true },
            expected: "+1.5 kB",
        },
        {
            scenario: "a negative signed SI size",
            value: -5,
            options: { signed: true },
            expected: "-5 byte",
        },
        {
            scenario: "a signed zero",
            value: 0,
            options: { signed: true },
            expected: "0 byte",
        },
        {
            scenario: "a size above the largest unit",
            value: 1e21,
            options: {},
            expected: "1,000 EB",
        },
        {
            scenario: "a size just below the next unit",
            value: 999,
            options: {},
            expected: "999 byte",
        },
        {
            scenario: "an exact SI boundary",
            value: 1000,
            options: {},
            expected: "1 kB",
        },
        {
            scenario: "an IEC size",
            value: 1536,
            options: { standard: "IEC" as const },
            expected: "1.5 KiB",
        },
        {
            scenario: "an IEC size with fraction digits",
            value: 1536,
            options: { standard: "IEC" as const, maximumFractionDigits: 0 },
            expected: "2 KiB",
        },
        {
            scenario: "a negative IEC size",
            value: -1536,
            options: { standard: "IEC" as const },
            expected: "-1.5 KiB",
        },
        {
            scenario: "a signed positive IEC size",
            value: 1536,
            options: { standard: "IEC" as const, signed: true },
            expected: "+1.5 KiB",
        },
        {
            scenario: "a signed zero IEC size",
            value: 0,
            options: { standard: "IEC" as const, signed: true },
            expected: "0 byte",
        },
        {
            scenario: "a negative IEC bit size",
            value: -1024,
            options: { standard: "IEC" as const, bits: true },
            expected: "-1 Kibit",
        },
        {
            scenario: "an IEC bit size with fraction digits",
            value: 1536,
            options: {
                standard: "IEC" as const,
                bits: true,
                maximumFractionDigits: 1,
            },
            expected: "1.5 Kibit",
        },
        {
            scenario: "an SI bit size",
            value: 1500,
            options: { bits: true },
            expected: "1.5 kb",
        },
    ])("formats $scenario", ({ value, options, expected }) => {
        const result = formatBytes({ value, locale: "en-US", ...options });
        expect(result).toBe(expected);
    });

    it.each([
        { scenario: "an SI size", options: {}, pattern: /^1[.,]5\D+$/ },
        {
            scenario: "an IEC size",
            options: { standard: "IEC" as const },
            pattern: /^1[.,]5 KiB$/,
        },
        {
            scenario: "an IEC bit size",
            options: { standard: "IEC" as const, bits: true },
            pattern: /^1[.,]5 Kibit$/,
        },
    ])("formats $scenario without a locale", ({ options, pattern }) => {
        expect(
            formatBytes({
                value:
                    options.bits === true
                        ? 1536
                        : options.standard === "IEC"
                          ? 1536
                          : 1500,
                ...options,
            }),
        ).toMatch(pattern);
    });

    it("returns undefined for a non-finite size", () => {
        expect(
            formatBytes({ value: Number.POSITIVE_INFINITY }),
        ).toBeUndefined();
    });
});
