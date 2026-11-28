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
