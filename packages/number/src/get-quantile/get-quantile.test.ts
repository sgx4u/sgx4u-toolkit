import { describe, expect, it } from "vitest";
import { getQuantile } from "../index.js";

describe("getQuantile", () => {
    it("covers the documented behavior", () => {
        expect(getQuantile({ values: [1, 2, 3, 4], probability: 0.5 })).toBe(
            2.5,
        );
        expect(
            getQuantile({
                values: [1, 2, 3, 4],
                probability: 0.5,
                method: "inclusive",
            }),
        ).toBe(2.5);
        expect(
            getQuantile({
                values: [1, 2, 3, 4],
                probability: 0,
                method: "exclusive",
            }),
        ).toBeUndefined();
        expect(
            getQuantile({
                values: [10, 20, 30],
                probability: 0.5,
                method: "lower",
            }),
        ).toBe(20);
        expect(
            getQuantile({
                values: [10, 20, 30],
                probability: 0.5,
                method: "higher",
            }),
        ).toBe(20);
        expect(() => getQuantile({ values: [1], probability: 2 })).toThrow(
            RangeError,
        );
    });
});

describe("getQuantile methods and invalid values", () => {
    const values = [1, 2, 3, 4, 5, 6, 7, 8];

    it.each([
        {
            scenario: "the nearest method",
            method: "nearest" as const,
            probability: 0.5,
        },
        {
            scenario: "the midpoint method",
            method: "midpoint" as const,
            probability: 0.5,
        },
        {
            scenario: "the higher method",
            method: "higher" as const,
            probability: 0.25,
        },
        {
            scenario: "the lower method",
            method: "lower" as const,
            probability: 0.25,
        },
        {
            scenario: "the exclusive method",
            method: "exclusive" as const,
            probability: 0.5,
        },
    ])("returns a number for $scenario", ({ method, probability }) => {
        expect(getQuantile({ values, probability, method })).toBeTypeOf(
            "number",
        );
    });

    it("returns undefined when a value is NaN", () => {
        expect(
            getQuantile({ values: [1, Number.NaN], probability: 0.5 }),
        ).toBeUndefined();
    });
});

describe("getQuantile near the edge of the double range", () => {
    it.each([
        {
            method: "linear" as const,
            values: [-Number.MAX_VALUE, Number.MAX_VALUE],
            probability: 0.5,
            expected: 0,
        },
        {
            method: "inclusive" as const,
            values: [-Number.MAX_VALUE, Number.MAX_VALUE],
            probability: 0.5,
            expected: 0,
        },
        {
            method: "midpoint" as const,
            values: [Number.MAX_VALUE, Number.MAX_VALUE],
            probability: 0.5,
            expected: Number.MAX_VALUE,
        },
        {
            method: "exclusive" as const,
            values: [-Number.MAX_VALUE, 0, Number.MAX_VALUE],
            probability: 0.5,
            expected: 0,
        },
    ])(
        "stays finite for the $method method",
        ({ method, values, probability, expected }) => {
            expect(getQuantile({ values, probability, method })).toBe(expected);
        },
    );

    it("keeps a quarter of the way between the extremes finite", () => {
        const result = getQuantile({
            values: [-Number.MAX_VALUE, Number.MAX_VALUE],
            probability: 0.75,
        });

        expect(result).toBeCloseTo(Number.MAX_VALUE / 2, -295);
    });
});
