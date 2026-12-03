import { assert, integer, property } from "fast-check";
import { describe, expect, it } from "vitest";
import { parseBytes } from "../index.js";

describe("parseBytes", () => {
    it("covers the documented behavior", () => {
        expect(parseBytes({ value: "1.34 kB" })).toBe(1340);
        expect(parseBytes({ value: "1 KiB" })).toBe(1024);
        expect(parseBytes({ value: "500B" })).toBe(500);
        expect(parseBytes({ value: "1.5 MB" })).toBe(1_500_000);
        expect(parseBytes({ value: "1 kbit" })).toBe(125);
        expect(parseBytes({ value: "1 KB", standard: "SI" })).toBe(1000);
        expect(parseBytes({ value: "1 KB", standard: "IEC" })).toBe(1024);
        expect(parseBytes({ value: "nope" })).toBeUndefined();
        expect(() =>
            parseBytes({ value: "1 B", standard: "nope" as "SI" }),
        ).toThrow(RangeError);
    });
});

describe("parseBytes units and standards", () => {
    it.each([
        {
            scenario: "a bare byte",
            value: "5 B",
            standard: "auto",
            expected: 5,
        },
        {
            scenario: "plural bytes",
            value: "2 bytes",
            standard: "auto",
            expected: 2,
        },
        { scenario: "bits", value: "16 bits", standard: "auto", expected: 2 },
        {
            scenario: "lowercase kilo in IEC mode",
            value: "1 kB",
            standard: "IEC",
            expected: 1000,
        },
        {
            scenario: "uppercase kilo in SI mode",
            value: "1 KB",
            standard: "SI",
            expected: 1000,
        },
        {
            scenario: "uppercase kilo in IEC mode",
            value: "1 KB",
            standard: "IEC",
            expected: 1024,
        },
        {
            scenario: "uppercase kilo in auto mode",
            value: "1 KB",
            standard: "auto",
            expected: 1024,
        },
        {
            scenario: "mega in SI mode",
            value: "1 MB",
            standard: "SI",
            expected: 1_000_000,
        },
        {
            scenario: "mega in IEC mode",
            value: "1 MB",
            standard: "IEC",
            expected: 1_048_576,
        },
        {
            scenario: "mega in auto mode",
            value: "1 MB",
            standard: "auto",
            expected: 1_000_000,
        },
        {
            scenario: "an explicit IEC unit in SI mode",
            value: "1 MiB",
            standard: "SI",
            expected: 1_048_576,
        },
        {
            scenario: "kilobits",
            value: "1 kbit",
            standard: "auto",
            expected: 125,
        },
        {
            scenario: "uppercase kilobits in IEC mode",
            value: "1 Kbit",
            standard: "IEC",
            expected: 128,
        },
        {
            scenario: "a fraction with an exponent",
            value: "1.5e1 kB",
            standard: "auto",
            expected: 15_000,
        },
        {
            scenario: "surrounding spaces",
            value: "  3 B  ",
            standard: "auto",
            expected: 3,
        },
        {
            scenario: "text without a unit",
            value: "5",
            standard: "auto",
            expected: undefined,
        },
        {
            scenario: "an unknown unit",
            value: "5 xyz",
            standard: "auto",
            expected: undefined,
        },
        {
            scenario: "a magnitude that overflows",
            value: "1e999 B",
            standard: "auto",
            expected: undefined,
        },
        {
            scenario: "a size that overflows after scaling",
            value: "1e308 EB",
            standard: "auto",
            expected: undefined,
        },
    ])("parses $scenario", ({ value, standard, expected }) => {
        expect(
            parseBytes({ value, standard: standard as "SI" | "IEC" | "auto" }),
        ).toBe(expected);
    });

    it("throws a RangeError for an unknown standard", () => {
        expect(() =>
            parseBytes({ value: "1 B", standard: "binary" as never }),
        ).toThrow(RangeError);
    });
});

describe("parseBytes standards", () => {
    it.each([
        {
            scenario: "a binary unit with the auto standard",
            value: "2 MiB",
            standard: "auto" as const,
            expected: 2 * 1024 * 1024,
        },
        {
            scenario: "a decimal unit read with the IEC standard",
            value: "1 MB",
            standard: "IEC" as const,
            expected: 1024 * 1024,
        },
    ])("parses $scenario", ({ value, standard, expected }) => {
        expect(parseBytes({ value, standard })).toBe(expected);
    });
});

describe("parseBytes keeps decimal sizes exact", () => {
    it.each([
        { value: "16.15 MB", expected: 16_150_000 },
        { value: "65.9 MB", expected: 65_900_000 },
        { value: "8.05 MB", expected: 8_050_000 },
        { value: "0.1 GiB", expected: 107_374_182.4 },
        { value: "1.1 kbit", expected: 137.5 },
    ])("reads $value as $expected", ({ value, expected }) => {
        expect(parseBytes({ value })).toBe(expected);
    });

    it("reads every size written with two decimals without a rounding error", () => {
        assert(
            property(integer({ min: 0, max: 1_000_000 }), (hundredths) => {
                const text = `${String(hundredths / 100)} MB`;

                expect(parseBytes({ value: text })).toBe(hundredths * 10_000);
            }),
            { numRuns: 300, seed: 20_261_203 },
        );
    });

    it("returns undefined when the size is not a finite number of bytes", () => {
        expect(parseBytes({ value: "1e308 EB" })).toBeUndefined();
    });
});
