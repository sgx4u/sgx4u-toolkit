import { describe, expect, it } from "vitest";
import { interpolateAlongValues } from "../index.js";

describe("interpolateAlongValues", () => {
    it("covers the documented behavior", () => {
        expect(interpolateAlongValues({ values: [0, 10, 30], amount: 0 })).toBe(
            0,
        );
        expect(interpolateAlongValues({ values: [0, 10, 30], amount: 1 })).toBe(
            30,
        );
        expect(
            interpolateAlongValues({ values: [0, 10, 30], amount: 0.5 }),
        ).toBe(10);
        expect(
            interpolateAlongValues({ values: [1], amount: 0.5 }),
        ).toBeUndefined();
        expect(
            interpolateAlongValues({ values: [0, Number.NaN], amount: 0.5 }),
        ).toBeUndefined();
    });
});

describe("interpolateAlongValues at the ends and the edges of the double range", () => {
    it("returns the last value exactly at amount 1", () => {
        expect(interpolateAlongValues({ values: [1e16, 1], amount: 1 })).toBe(
            1,
        );
    });

    it("finds the middle of a segment wider than the largest double", () => {
        expect(
            interpolateAlongValues({
                values: [-Number.MAX_VALUE, Number.MAX_VALUE],
                amount: 0.5,
            }),
        ).toBe(0);
    });

    it.each([
        { scenario: "before the first value", amount: -2 },
        { scenario: "past the last value", amount: 3 },
    ])(
        "returns undefined when extrapolating $scenario leaves the double range",
        ({ amount }) => {
            expect(
                interpolateAlongValues({
                    values: [0, Number.MAX_VALUE],
                    amount,
                }),
            ).toBeUndefined();
        },
    );
});
