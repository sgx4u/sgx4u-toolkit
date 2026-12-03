import { assert, double, integer, property } from "fast-check";
import { describe, expect, it } from "vitest";
import { toSignificantDigits } from "../index.js";

describe("toSignificantDigits", () => {
    it("covers the documented behavior", () => {
        expect(toSignificantDigits({ value: 12345, digits: 2 })).toBe(12000);
        expect(toSignificantDigits({ value: 0.012345, digits: 3 })).toBe(
            0.0123,
        );
        expect(
            toSignificantDigits({ value: Number.NaN, digits: 2 }),
        ).toBeUndefined();
        expect(() => toSignificantDigits({ value: 1, digits: 0 })).toThrow(
            RangeError,
        );
        expect(toSignificantDigits({ value: 1e-320, digits: 1 })).toBeCloseTo(
            1e-320,
        );
        expect(toSignificantDigits({ value: 12345, digits: 20 })).toBe(12345);
        expect(
            toSignificantDigits({ value: -12345, digits: 2, mode: "ceil" }),
        ).toBe(-12000);
        expect(
            toSignificantDigits({ value: -12345, digits: 2, mode: "floor" }),
        ).toBe(-13000);
        expect(
            toSignificantDigits({ value: 12345, digits: 2, mode: "ceil" }),
        ).toBe(13000);
        expect(
            toSignificantDigits({ value: -1.25, digits: 2, mode: "halfCeil" }),
        ).toBe(-1.2);
        expect(
            toSignificantDigits({ value: -1.25, digits: 2, mode: "halfFloor" }),
        ).toBe(-1.3);
        expect(
            toSignificantDigits({
                value: -1.25,
                digits: 2,
                mode: "halfExpand",
            }),
        ).toBe(-1.3);
    });
});

describe("toSignificantDigits at the edges of the double range", () => {
    it.each([
        { scenario: "positive zero", value: 0, expected: 0 },
        { scenario: "negative zero", value: -0, expected: -0 },
        { scenario: "the smallest subnormal", value: 5e-324, expected: 5e-324 },
        {
            scenario: "a value that rounds up to Infinity",
            value: Number.MAX_VALUE,
            expected: undefined,
        },
        {
            scenario: "a negative value that rounds past the double range",
            value: -Number.MAX_VALUE,
            expected: undefined,
        },
    ])("handles $scenario", ({ value, expected }) => {
        expect(toSignificantDigits({ value, digits: 1 })).toBe(expected);
    });
});

describe("toSignificantDigits when the power of ten estimate is one too high", () => {
    it("stays within a trillionth of the input for a value near the subnormal range", () => {
        const value = 9.9999999999995e-311;
        const result = toSignificantDigits({ value, digits: 1 });
        expect(result).toBeDefined();
        expect(Math.abs((result ?? 0) - value) / value).toBeLessThan(1e-12);
    });
});

describe("toSignificantDigits rounds the exact value", () => {
    it.each([
        {
            scenario: "a tie that a division would miss",
            value: 12345,
            digits: 4,
            expected: 12350,
        },
        {
            scenario: "a tie in the hundreds",
            value: 1235,
            digits: 3,
            expected: 1240,
        },
        {
            scenario: "one digit of a fraction",
            value: 0.25448183007856184,
            digits: 1,
            expected: 0.3,
        },
        {
            scenario: "a result a multiplication would smear",
            value: 465_953_199_291.394,
            digits: 5,
            expected: 465_950_000_000,
        },
        {
            scenario: "a tiny negative value",
            value: -3.3978102254890366e-9,
            digits: 4,
            expected: -3.398e-9,
        },
        {
            scenario: "a large exponent",
            value: 1.2345e300,
            digits: 3,
            expected: 1.23e300,
        },
        {
            scenario: "a subnormal",
            value: Number("1.2345e-320"),
            digits: 2,
            expected: Number("1.2e-320"),
        },
        {
            scenario: "a carry into the next power of ten",
            value: 999.5,
            digits: 3,
            expected: 1000,
        },
        {
            scenario: "a carry below one",
            value: 0.0999999,
            digits: 2,
            expected: 0.1,
        },
    ])(
        "returns the double nearest the decimal result for $scenario",
        ({ value, digits, expected }) => {
            expect(toSignificantDigits({ value, digits })).toBe(expected);
        },
    );

    it("matches Number#toPrecision, which rounds the exact value half up", () => {
        assert(
            property(
                double({ noNaN: true, noDefaultInfinity: true }),
                integer({ min: 1, max: 17 }),
                (value, digits) => {
                    const expected =
                        value === 0 ? value : Number(value.toPrecision(digits));
                    const actual = toSignificantDigits({ value, digits });
                    expect(actual).toBe(
                        Number.isFinite(expected) ? expected : undefined,
                    );
                },
            ),
            { numRuns: 500, seed: 20_261_203 },
        );
    });

    it("rounds toward the requested side in the directed modes", () => {
        expect(
            toSignificantDigits({ value: 12345.0001, digits: 4, mode: "ceil" }),
        ).toBe(12350);
        expect(
            toSignificantDigits({
                value: 12349.9999,
                digits: 4,
                mode: "floor",
            }),
        ).toBe(12340);
        expect(
            toSignificantDigits({
                value: -12349.9999,
                digits: 4,
                mode: "trunc",
            }),
        ).toBe(-12340);
    });
});
