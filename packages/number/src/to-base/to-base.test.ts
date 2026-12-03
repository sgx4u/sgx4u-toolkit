import { assert, bigInt, integer, property } from "fast-check";
import { describe, expect, it } from "vitest";
import { fromBase, toBase } from "../index.js";

describe("toBase", () => {
    it("covers the documented behavior", () => {
        expect(toBase({ value: 255, base: 16, prefix: true })).toBe("0xff");
        expect(
            toBase({ value: 10n, base: 2, prefix: true, minimumDigits: 4 }),
        ).toBe("0b1010");
        expect(toBase({ value: -3, base: 10 })).toBe("-3");
        expect(toBase({ value: 1.5, base: 10 })).toBeUndefined();
        expect(
            toBase({ value: Number.MAX_SAFE_INTEGER + 2, base: 10 }),
        ).toBeUndefined();
        expect(() => toBase({ value: 1, base: 1 })).toThrow(RangeError);
    });
});

describe("toBase digits, signs, and padding", () => {
    it.each([
        { scenario: "zero", value: 0, base: 10, expected: "0" },
        { scenario: "negative zero", value: -0, base: 10, expected: "0" },
        {
            scenario: "a negative number",
            value: -255,
            base: 16,
            expected: "-ff",
        },
        {
            scenario: "a negative bigint",
            value: -255n,
            base: 2,
            expected: "-11111111",
        },
        {
            scenario: "a bigint beyond the safe range",
            value: 2n ** 70n,
            base: 16,
            expected: "400000000000000000",
        },
        {
            scenario: "a number beyond the safe range",
            value: 2 ** 60,
            base: 10,
            expected: undefined,
        },
        { scenario: "a fraction", value: 1.5, base: 10, expected: undefined },
        { scenario: "the highest base", value: 35, base: 36, expected: "z" },
    ])("converts $scenario", ({ value, base, expected }) => {
        expect(toBase({ value, base })).toBe(expected);
    });

    it.each([
        { scenario: "binary", base: 2, expected: "0b101" },
        { scenario: "octal", base: 8, expected: "0o5" },
        { scenario: "hexadecimal", base: 16, expected: "0x5" },
        { scenario: "a base without a marker", base: 36, expected: "5" },
    ])("adds the prefix for $scenario", ({ base, expected }) => {
        expect(toBase({ value: 5, base, prefix: true })).toBe(expected);
    });

    it("pads to the minimum digits after the sign and before the prefix content", () => {
        expect(
            toBase({ value: -5, base: 2, prefix: true, minimumDigits: 6 }),
        ).toBe("-0b000101");
        expect(toBase({ value: 123456, base: 10, minimumDigits: 3 })).toBe(
            "123456",
        );
    });

    it.each([0, -1, 1.5, Number.NaN])(
        "throws a RangeError for minimumDigits %s",
        (minimumDigits) => {
            expect(() => toBase({ value: 5, base: 10, minimumDigits })).toThrow(
                RangeError,
            );
        },
    );

    it.each([1, 37, 2.5, Number.NaN])(
        "throws a RangeError for base %s",
        (base) => {
            expect(() => toBase({ value: 5, base })).toThrow(RangeError);
        },
    );
});

describe("toBase with very large integers", () => {
    it("writes a 400,000-bit integer in base 2 without a per-digit loop", () => {
        const text = toBase({ value: 2n ** 400_000n, base: 2 });

        expect(text).toBe(`1${"0".repeat(400_000)}`);
    });

    it("round-trips bigints through every base", () => {
        assert(
            property(
                bigInt({ min: -(2n ** 200n), max: 2n ** 200n }),
                integer({ min: 2, max: 36 }),
                (value, base) => {
                    const text = toBase({ value, base });

                    expect(
                        BigInt(
                            fromBase({ value: text ?? "", base }) ?? Number.NaN,
                        ),
                    ).toBe(value);
                },
            ),
            { numRuns: 300, seed: 20_261_203 },
        );
    });
});
