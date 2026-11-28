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
