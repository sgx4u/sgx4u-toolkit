import { describe, expect, it } from "vitest";
import { interpolateAngle } from "../index.js";

describe("interpolateAngle", () => {
    it("covers the documented behavior", () => {
        expect(
            interpolateAngle({
                start: 350,
                end: 10,
                amount: 0.5,
                unit: "degrees",
            }),
        ).toBe(360);
        expect(interpolateAngle({ start: 0, end: Math.PI, amount: 0 })).toBe(0);
        expect(() =>
            interpolateAngle({
                start: 0,
                end: 1,
                amount: 0,
                unit: "turns" as "radians",
            }),
        ).toThrow(RangeError);
    });
});

describe("interpolateAngle shortest path and validation", () => {
    it.each([
        {
            scenario: "a clockwise difference over half a turn in degrees",
            start: 0,
            end: 270,
            unit: "degrees",
            expected: -90,
        },
        {
            scenario:
                "a counterclockwise difference over half a turn in degrees",
            start: 0,
            end: -270,
            unit: "degrees",
            expected: 90,
        },
        {
            scenario: "a wrap across zero in degrees",
            start: 350,
            end: 10,
            unit: "degrees",
            expected: 370,
        },
        {
            scenario: "a half turn in degrees",
            start: 0,
            end: 180,
            unit: "degrees",
            expected: 180,
        },
    ] as const)(
        "takes the short way for $scenario",
        ({ start, end, unit, expected }) => {
            expect(
                interpolateAngle({ start, end, amount: 1, unit }),
            ).toBeCloseTo(expected, 10);
        },
    );

    it("takes the short way in radians", () => {
        expect(
            interpolateAngle({ start: 0, end: (3 * Math.PI) / 2, amount: 1 }),
        ).toBeCloseTo(-Math.PI / 2, 10);
        expect(
            interpolateAngle({ start: 0, end: (-3 * Math.PI) / 2, amount: 1 }),
        ).toBeCloseTo(Math.PI / 2, 10);
    });

    it("throws a RangeError for an unknown unit", () => {
        expect(() =>
            interpolateAngle({
                start: 0,
                end: 1,
                amount: 0.5,
                unit: "turns" as never,
            }),
        ).toThrow(RangeError);
    });

    it.each([
        { scenario: "a NaN start", start: Number.NaN, end: 1, amount: 0.5 },
        {
            scenario: "an infinite end",
            start: 0,
            end: Number.POSITIVE_INFINITY,
            amount: 0.5,
        },
        { scenario: "a NaN amount", start: 0, end: 1, amount: Number.NaN },
    ])("returns undefined for $scenario", ({ start, end, amount }) => {
        expect(interpolateAngle({ start, end, amount })).toBeUndefined();
    });
});
