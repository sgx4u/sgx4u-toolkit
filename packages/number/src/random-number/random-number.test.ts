import { describe, expect, it } from "vitest";
import { randomNumber } from "../index.js";

describe("randomNumber", () => {
    it("covers the documented behavior", () => {
        expect(randomNumber({ lower: 0, upper: 10, random: () => 0.5 })).toBe(
            5,
        );
        expect(
            randomNumber({
                lower: 2,
                upper: 2,
                includeUpper: true,
                random: () => 0,
            }),
        ).toBe(2);
        expect(() =>
            randomNumber({ lower: 2, upper: 1, random: () => 0 }),
        ).toThrow(RangeError);
        expect(() =>
            randomNumber({ lower: 1, upper: 1, random: () => 0 }),
        ).toThrow(RangeError);
        const upper = 1 + 2 * Number.EPSILON;
        const nearUpper = randomNumber({
            lower: 1,
            upper,
            includeUpper: false,
            random: () => 1 - Number.EPSILON,
        });
        expect(nearUpper).toBeGreaterThan(1);
        expect(nearUpper).toBeLessThan(upper);
    });
});

describe("randomNumber sources", () => {
    it("uses Math.random when no source is given", () => {
        for (let attempt = 0; attempt < 50; attempt += 1) {
            const result = randomNumber({ lower: 2, upper: 3 });

            expect(result).toBeGreaterThanOrEqual(2);
            expect(result).toBeLessThan(3);
        }
    });

    it("can reach the upper bound only when includeUpper is true", () => {
        const highest = () => 1 - Number.EPSILON / 2;

        expect(
            randomNumber({ lower: 0, upper: 1, random: highest }),
        ).toBeLessThan(1);
        expect(
            randomNumber({
                lower: 0,
                upper: 1,
                includeUpper: true,
                random: highest,
            }),
        ).toBeLessThanOrEqual(1);
    });
});

describe("randomNumber sources", () => {
    it("uses Math.random when no source is given", () => {
        for (let attempt = 0; attempt < 50; attempt += 1) {
            const result = randomNumber({ lower: 2, upper: 3 });

            expect(result).toBeGreaterThanOrEqual(2);
            expect(result).toBeLessThan(3);
        }
    });

    it("can reach the upper bound only when includeUpper is true", () => {
        const highest = () => 1 - Number.EPSILON / 2;

        expect(
            randomNumber({ lower: 0, upper: 1, random: highest }),
        ).toBeLessThan(1);
        expect(
            randomNumber({
                lower: 0,
                upper: 1,
                includeUpper: true,
                random: highest,
            }),
        ).toBeLessThanOrEqual(1);
    });
});

describe("randomNumber random source and range edges", () => {
    it.each([
        { scenario: "one", sample: 1 },
        { scenario: "a negative number", sample: -0.1 },
        { scenario: "NaN", sample: Number.NaN },
        { scenario: "above one", sample: 1.5 },
        { scenario: "a string", sample: "0.5" as never },
    ])(
        "throws a RangeError when the random source returns $scenario",
        ({ sample }) => {
            expect(() =>
                randomNumber({ lower: 0, upper: 1, random: () => sample }),
            ).toThrow(RangeError);
        },
    );

    it.each([
        {
            scenario: "a positive upper bound that rounding reaches",
            lower: 0.3,
            upper: 0.7,
            expected: 0.6999999999999998,
        },
        {
            scenario: "an upper bound of zero that rounding reaches",
            lower: -5e-324,
            upper: 0,
            expected: -5e-324,
        },
        {
            scenario: "a negative upper bound that rounding reaches",
            lower: -1.0000000000000002,
            upper: -1,
            expected: -1.0000000000000002,
        },
    ])(
        "stays below an excluded upper bound for $scenario",
        ({ lower, upper, expected }) => {
            expect(
                randomNumber({
                    lower,
                    upper,
                    random: () => 0.9999999999999999,
                }),
            ).toBe(expected);
        },
    );

    it("clamps to the upper bound when the span overflows and the upper bound is included", () => {
        expect(
            randomNumber({
                lower: -1.7e308,
                upper: 1.7e308,
                includeUpper: true,
                random: () => 0.5,
            }),
        ).toBe(1.7e308);
    });

    it("stays just below the upper bound when the span overflows and the upper bound is excluded", () => {
        expect(
            randomNumber({
                lower: -1.7e308,
                upper: 1.7e308,
                random: () => 0.5,
            }),
        ).toBe(1.6999999999999997e308);
    });
});

describe("randomNumber with an inclusive upper bound", () => {
    it("returns the lower bound when the random source returns zero", () => {
        expect(
            randomNumber({
                lower: 0,
                upper: 1,
                includeUpper: true,
                random: () => 0,
            }),
        ).toBe(0);
    });
});
