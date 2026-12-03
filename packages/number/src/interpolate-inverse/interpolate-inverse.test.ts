import { describe, expect, it } from "vitest";
import { interpolateInverse } from "../index.js";

describe("interpolateInverse", () => {
    it("covers the documented behavior", () => {
        expect(interpolateInverse({ start: 0, end: 10, value: 5 })).toBe(0.5);
        expect(interpolateInverse({ start: 2, end: 2, value: 2 })).toBe(0);
        expect(
            interpolateInverse({ start: 2, end: 2, value: 3 }),
        ).toBeUndefined();
    });
});

describe("interpolateInverse invalid and degenerate input", () => {
    it.each([
        { scenario: "a NaN start", start: Number.NaN, end: 1, value: 0 },
        {
            scenario: "an infinite end",
            start: 0,
            end: Number.POSITIVE_INFINITY,
            value: 0,
        },
        { scenario: "a NaN value", start: 0, end: 1, value: Number.NaN },
        {
            scenario: "equal ends and a different value",
            start: 2,
            end: 2,
            value: 3,
        },
    ])("returns undefined for $scenario", ({ start, end, value }) => {
        expect(interpolateInverse({ start, end, value })).toBeUndefined();
    });

    it("returns 0 for equal ends and a value equal to them", () => {
        expect(interpolateInverse({ start: 2, end: 2, value: 2 })).toBe(0);
    });
});

describe("interpolateInverse near the edge of the double range", () => {
    it("finds the middle of a segment wider than the largest double", () => {
        expect(
            interpolateInverse({
                start: -Number.MAX_VALUE,
                end: Number.MAX_VALUE,
                value: 0,
            }),
        ).toBe(0.5);
    });

    it("returns undefined when the amount is not a finite number", () => {
        expect(
            interpolateInverse({
                start: 0,
                end: Number.MIN_VALUE,
                value: 1e300,
            }),
        ).toBeUndefined();
    });
});
