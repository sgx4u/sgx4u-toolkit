import { describe, expect, it, vi } from "vitest";
import { randomInteger } from "../index.js";

describe("randomInteger", () => {
    it("covers the documented behavior", () => {
        expect(randomInteger({ lower: 1, upper: 6, random: () => 0 })).toBe(1);
        expect(
            randomInteger({
                lower: 1,
                upper: 6,
                includeUpper: false,
                random: () => 0.999,
            }),
        ).toBe(5);
        expect(() =>
            randomInteger({ lower: 2, upper: 1, random: () => 0 }),
        ).toThrow(RangeError);
        expect(() =>
            randomInteger({ lower: 1.5, upper: 2, random: () => 0 }),
        ).toThrow(RangeError);
    });
});

describe("randomInteger default random source", () => {
    it("uses Math.random when no source is given", () => {
        const randomSpy = vi.spyOn(Math, "random").mockReturnValue(0.999999);
        try {
            expect(randomInteger({ lower: 1, upper: 6 })).toBe(6);
            expect(randomSpy).toHaveBeenCalled();
        } finally {
            randomSpy.mockRestore();
        }
    });
});

describe("randomInteger range validation", () => {
    it("throws a RangeError for an integer span beyond the safe range", () => {
        expect(() =>
            randomInteger({
                lower: -(2 ** 53),
                upper: 2 ** 53 - 2,
                random: () => 0.5,
            }),
        ).toThrow(RangeError);
    });

    it("throws a RangeError for non-integer bounds or an empty range", () => {
        expect(() =>
            randomInteger({ lower: 0.5, upper: 3, random: () => 0.5 }),
        ).toThrow(RangeError);
        expect(() =>
            randomInteger({
                lower: 3,
                upper: 3,
                includeUpper: false,
                random: () => 0.5,
            }),
        ).toThrow(RangeError);
    });
});
