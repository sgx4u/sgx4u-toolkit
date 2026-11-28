import { describe, expect, it, vi } from "vitest";
import { createUniqueRandomInteger } from "../index.js";

describe("createUniqueRandomInteger", () => {
    it("covers the documented behavior", () => {
        const next = createUniqueRandomInteger({
            lower: 1,
            upper: 2,
            random: () => 0,
        });
        const first = next();
        const second = next();
        expect([first, second].sort()).toEqual([1, 2]);
        expect([1, 2]).toContain(next());
        expect(() =>
            createUniqueRandomInteger({ lower: 3, upper: 1, random: () => 0 }),
        ).toThrow(RangeError);
    });
});

describe("createUniqueRandomInteger default random source", () => {
    it("uses Math.random when no source is given", () => {
        const randomSpy = vi.spyOn(Math, "random").mockReturnValue(0);
        try {
            const next = createUniqueRandomInteger({ lower: 1, upper: 3 });
            const drawn = [next(), next(), next()].sort();
            expect(drawn).toEqual([1, 2, 3]);
            expect(randomSpy).toHaveBeenCalled();
        } finally {
            randomSpy.mockRestore();
        }
    });
});

describe("createUniqueRandomInteger ranges", () => {
    it("excludes the upper bound when asked", () => {
        const next = createUniqueRandomInteger({
            lower: 1,
            upper: 4,
            includeUpper: false,
            random: () => 0,
        });
        expect([next(), next(), next()].sort()).toEqual([1, 2, 3]);
    });

    it("starts a new round after every value was drawn", () => {
        const next = createUniqueRandomInteger({
            lower: 1,
            upper: 2,
            random: () => 0,
        });
        const firstRound = [next(), next()].sort();
        const secondRound = [next(), next()].sort();
        expect(firstRound).toEqual([1, 2]);
        expect(secondRound).toEqual([1, 2]);
    });

    it.each([
        { scenario: "a non-integer lower bound", lower: 0.5, upper: 3 },
        { scenario: "a lower bound above the upper bound", lower: 5, upper: 3 },
        { scenario: "an empty range", lower: 3, upper: 3, includeUpper: false },
        { scenario: "a span above one million", lower: 0, upper: 1_000_000 },
        {
            scenario: "a span beyond the safe range",
            lower: -(2 ** 53),
            upper: 2 ** 53,
        },
    ])(
        "throws a RangeError for $scenario",
        ({ lower, upper, includeUpper }) => {
            expect(() =>
                createUniqueRandomInteger({
                    lower,
                    upper,
                    ...(includeUpper === undefined ? {} : { includeUpper }),
                }),
            ).toThrow(RangeError);
        },
    );
});
