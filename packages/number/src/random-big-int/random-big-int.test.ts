import { describe, expect, it, vi } from "vitest";
import { randomBigInt } from "../index.js";

describe("randomBigInt", () => {
    it("covers the documented behavior", () => {
        expect(randomBigInt({ lower: 1n, upper: 3n, random: () => 0 })).toBe(
            1n,
        );
        expect(() =>
            randomBigInt({ lower: 3n, upper: 1n, random: () => 0 }),
        ).toThrow(RangeError);
    });
});

describe("randomBigInt default random source", () => {
    it("uses Math.random when no source is given", () => {
        const randomSpy = vi.spyOn(Math, "random").mockReturnValue(0);
        try {
            expect(randomBigInt({ lower: 1n, upper: 6n })).toBe(1n);
            expect(randomSpy).toHaveBeenCalled();
        } finally {
            randomSpy.mockRestore();
        }
    });
});

describe("randomBigInt bounds", () => {
    it.each([
        {
            scenario: "an excluded upper bound",
            lower: 1n,
            upper: 3n,
            includeUpper: false,
            sample: 1 / 2 ** 32,
            expected: 2n,
        },
        {
            scenario: "an included upper bound",
            lower: 1n,
            upper: 3n,
            includeUpper: true,
            sample: 2 / 2 ** 32,
            expected: 3n,
        },
        {
            scenario: "a single value range",
            lower: 5n,
            upper: 5n,
            includeUpper: true,
            sample: 0.5,
            expected: 5n,
        },
        {
            scenario: "a range wider than 32 bits",
            lower: 0n,
            upper: 2n ** 40n,
            includeUpper: false,
            sample: 0,
            expected: 0n,
        },
    ])(
        "picks from $scenario",
        ({ lower, upper, includeUpper, sample, expected }) => {
            expect(
                randomBigInt({
                    lower,
                    upper,
                    includeUpper,
                    random: () => sample,
                }),
            ).toBe(expected);
        },
    );

    it("throws a RangeError when the range is empty", () => {
        expect(() =>
            randomBigInt({ lower: 3n, upper: 3n, includeUpper: false }),
        ).toThrow(RangeError);
        expect(() => randomBigInt({ lower: 4n, upper: 3n })).toThrow(
            RangeError,
        );
    });
});

describe("randomBigInt with a wide inclusive range", () => {
    it("returns a value inside a range wider than the random source precision", () => {
        const value = randomBigInt({
            lower: 0n,
            upper: 1n << 40n,
            includeUpper: true,
            random: () => 0.25,
        });
        expect(value).toBeGreaterThanOrEqual(0n);
        expect(value).toBeLessThanOrEqual(1n << 40n);
    });
});
