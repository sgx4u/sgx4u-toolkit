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

describe("formatBytes when rounding reaches the next unit", () => {
    it.each([
        {
            scenario: "a size that prints as 1,000 kB",
            value: 999_999,
            options: {},
            expected: "1 MB",
        },
        {
            scenario: "a negative size",
            value: -999_999,
            options: {},
            expected: "-1 MB",
        },
        {
            scenario: "a binary size",
            value: 1024 ** 2 - 1,
            options: { standard: "IEC" as const },
            expected: "1 MiB",
        },
        {
            scenario: "a binary size in bits",
            value: 1024 ** 2 - 1,
            options: { standard: "IEC" as const, bits: true },
            expected: "1 Mibit",
        },
        {
            scenario: "a size that rounds up from bytes",
            value: 999.995,
            options: {},
            expected: "1 kB",
        },
        {
            scenario: "a size that rounds up with no fraction digits",
            value: 999.5,
            options: { maximumFractionDigits: 0 },
            expected: "1 kB",
        },
        {
            scenario: "two steps in a row",
            value: 999_999_999_999,
            options: {},
            expected: "1 TB",
        },
    ])(
        "writes $scenario in the larger unit",
        ({ value, options, expected }) => {
            expect(formatBytes({ value, locale: "en-US", ...options })).toBe(
                expected,
            );
        },
    );

    it.each([
        {
            scenario: "a size that stays below the rounding edge",
            value: 999_949,
            expected: "999.95 kB",
        },
        {
            scenario: "a size that stays in bytes",
            value: 999.4,
            expected: "999.4 byte",
        },
        {
            scenario: "a size that rounds down at the edge",
            value: 999_994,
            expected: "999.99 kB",
        },
    ])("keeps $scenario in its unit", ({ value, expected }) => {
        expect(formatBytes({ value, locale: "en-US" })).toBe(expected);
    });

    it("keeps the largest unit when there is no larger one", () => {
        expect(formatBytes({ value: 999.999e18, locale: "en-US" })).toBe(
            "1,000 EB",
        );
    });

    it.each([-1, 101])(
        "still reports maximumFractionDigits %s as invalid",
        (maximumFractionDigits) => {
            expect(() =>
                formatBytes({ value: 1500, maximumFractionDigits }),
            ).toThrow(RangeError);
        },
    );
});
