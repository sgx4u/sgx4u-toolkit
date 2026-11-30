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

describe("randomInteger wide spans", () => {
    it("returns an even integer where multiplying the sample used to return only odds", () => {
        const result = randomInteger({
            lower: 0,
            upper: Number.MAX_SAFE_INTEGER - 1,
            random: () => 0.5,
        });

        expect(result).toBe(2 ** 31);
    });

    it("reads the source once at a span of 2^52 and again above that", () => {
        let narrowReads = 0;
        const narrow = randomInteger({
            lower: 0,
            upper: 2 ** 52 - 1,
            random: () => {
                narrowReads += 1;
                return 0.5;
            },
        });

        expect(narrowReads).toBe(1);
        expect(narrow).toBe(2 ** 51);

        let wideReads = 0;
        randomInteger({
            lower: 0,
            upper: 2 ** 52,
            random: () => {
                wideReads += 1;
                return 0;
            },
        });

        expect(wideReads).toBe(2);
    });

    it("still returns an integer when every draw is rejected", () => {
        const highUnit = 0x1f_ffff / 0x1_0000_0000;
        const lowUnit = (0x1_0000_0000 - 1) / 0x1_0000_0000;
        let index = 0;
        const samples = [highUnit, lowUnit];
        const result = randomInteger({
            lower: 0,
            upper: Number.MAX_SAFE_INTEGER - 1,
            random: () => {
                const sample = samples[index % samples.length] ?? 0;
                index += 1;
                return sample;
            },
        });

        expect(result).toBe(0);
        expect(index).toBeGreaterThan(2);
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
