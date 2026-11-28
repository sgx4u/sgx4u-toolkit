import { describe, expect, it } from "vitest";
import { createSeededRandom } from "../index.js";

describe("createSeededRandom", () => {
    it("covers the documented behavior", () => {
        const first = createSeededRandom({ seed: "toolkit" });
        const second = createSeededRandom({ seed: "toolkit" });
        expect(first.random()).toBe(second.random());
        expect(first.randomInteger({ lower: 1, upper: 10 })).toBe(
            second.randomInteger({ lower: 1, upper: 10 }),
        );
        expect(first.randomNumber({ lower: 0, upper: 1 })).toBe(
            second.randomNumber({ lower: 0, upper: 1 }),
        );
        expect(() => createSeededRandom({ seed: Number.NaN })).toThrow(
            RangeError,
        );
    });
});

describe("createSeededRandom seeds", () => {
    it("repeats the same sequence for the same number seed", () => {
        const first = createSeededRandom({ seed: 42 });
        const second = createSeededRandom({ seed: 42 });
        const firstSequence = [first.random(), first.random(), first.random()];
        expect(firstSequence).toEqual([
            second.random(),
            second.random(),
            second.random(),
        ]);
        for (const sample of firstSequence) {
            expect(sample).toBeGreaterThanOrEqual(0);
            expect(sample).toBeLessThan(1);
        }
    });

    it("gives different sequences for different seeds", () => {
        expect(createSeededRandom({ seed: 42 }).random()).not.toBe(
            createSeededRandom({ seed: 43 }).random(),
        );
        expect(createSeededRandom({ seed: "alpha" }).random()).not.toBe(
            createSeededRandom({ seed: "beta" }).random(),
        );
    });

    it("throws a RangeError for an infinite seed", () => {
        expect(() =>
            createSeededRandom({ seed: Number.POSITIVE_INFINITY }),
        ).toThrow(RangeError);
    });
});
