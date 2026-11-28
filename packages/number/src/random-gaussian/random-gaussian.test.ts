import { describe, expect, it, vi } from "vitest";
import { randomGaussian } from "../index.js";

describe("randomGaussian", () => {
    it("covers the documented behavior", () => {
        const samples = [0.2, 0.8];
        let index = 0;
        const value = randomGaussian({ random: () => samples[index++] ?? 0.2 });
        expect(value).toEqual(expect.any(Number));
        expect(
            randomGaussian({ standardDeviation: 0, random: () => 0.5 }),
        ).toBeUndefined();
        expect(
            randomGaussian({ standardDeviation: -1, random: () => 0.5 }),
        ).toBeUndefined();
    });
});

describe("randomGaussian default random source", () => {
    it("uses Math.random when no source is given", () => {
        const randomSpy = vi.spyOn(Math, "random").mockReturnValue(0.5);
        try {
            expect(randomGaussian({})).toBeCloseTo(
                -Math.sqrt(2 * Math.log(2)),
                10,
            );
            expect(randomSpy).toHaveBeenCalledTimes(2);
        } finally {
            randomSpy.mockRestore();
        }
    });
});

describe("randomGaussian with invalid input", () => {
    it("returns undefined when the mean is NaN", () => {
        expect(
            randomGaussian({ mean: Number.NaN, random: () => 0.5 }),
        ).toBeUndefined();
    });
});
