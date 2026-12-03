import { describe, expect, it } from "vitest";
import { fromBase } from "../index.js";

describe("fromBase", () => {
    it("covers the documented behavior", () => {
        expect(fromBase({ value: "ff", base: 16 })).toBe(255);
        expect(fromBase({ value: "0xFF", base: 16 })).toBe(255);
        expect(fromBase({ value: "0b1010", base: 2 })).toBe(10);
        expect(fromBase({ value: "zz", base: 16 })).toBeUndefined();
        expect(() => fromBase({ value: "1", base: 40 })).toThrow(RangeError);
        const large = fromBase({ value: "1" + "0".repeat(20), base: 10 });
        expect(typeof large).toBe("bigint");
    });
});

describe("fromBase markers, signs, and invalid text", () => {
    it.each([
        {
            scenario: "a matching binary marker",
            value: "0b101",
            base: 2,
            expected: 5,
        },
        {
            scenario: "an uppercase hexadecimal marker",
            value: "0XfF",
            base: 16,
            expected: 255,
        },
        {
            scenario: "a matching octal marker",
            value: "0o17",
            base: 8,
            expected: 15,
        },
        {
            scenario: "a negative sign with a marker",
            value: "-0x10",
            base: 16,
            expected: -16,
        },
        {
            scenario: "a plus sign and surrounding spaces",
            value: "  +z ",
            base: 36,
            expected: 35,
        },
        {
            scenario: "a value beyond the safe range",
            value: "ffffffffffffffff",
            base: 16,
            expected: 2n ** 64n - 1n,
        },
        {
            scenario: "a negative value beyond the safe range",
            value: "-ffffffffffffffff",
            base: 16,
            expected: -(2n ** 64n - 1n),
        },
        {
            scenario: "a marker for another base",
            value: "0b101",
            base: 16,
            expected: undefined,
        },
        {
            scenario: "a digit outside the base",
            value: "129",
            base: 8,
            expected: undefined,
        },
        {
            scenario: "an empty string",
            value: "",
            base: 10,
            expected: undefined,
        },
        { scenario: "a sign alone", value: "-", base: 10, expected: undefined },
        { scenario: "a symbol", value: "1_0", base: 10, expected: undefined },
    ])("parses $scenario", ({ value, base, expected }) => {
        expect(fromBase({ value, base })).toBe(expected);
    });

    it.each([1, 37, 2.5, Number.NaN])(
        "throws a RangeError for base %s",
        (base) => {
            expect(() => fromBase({ value: "1", base })).toThrow(RangeError);
        },
    );
});

describe("fromBase prefixes and signs", () => {
    it("returns undefined for a binary prefix in base 10", () => {
        expect(fromBase({ value: "0b10", base: 10 })).toBeUndefined();
    });

    it("parses a negative hexadecimal value", () => {
        expect(fromBase({ value: "-ff", base: 16 })).toBe(-255);
    });
});

describe("fromBase in a base without a native prefix", () => {
    it.each([
        { scenario: "base 36 text", value: "zz", base: 36, expected: 1295 },
        { scenario: "base 3 text", value: "-2101", base: 3, expected: -64 },
        {
            scenario: "base 7 text past the safe range",
            value: "1".repeat(30),
            base: 7,
            expected: (7n ** 30n - 1n) / 6n,
        },
    ])("reads $scenario", ({ value, base, expected }) => {
        expect(fromBase({ value, base })).toBe(expected);
    });
});
