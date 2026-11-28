import { describe, expect, it } from "vitest";
import { interpolateSmoothstep } from "../index.js";

describe("interpolateSmoothstep", () => {
    it("covers the documented behavior", () => {
        expect(interpolateSmoothstep({ start: 0, end: 10, amount: 0 })).toBe(0);
        expect(interpolateSmoothstep({ start: 0, end: 10, amount: 1 })).toBe(
            10,
        );
        expect(interpolateSmoothstep({ start: 0, end: 10, amount: 0.5 })).toBe(
            5,
        );
        expect(interpolateSmoothstep({ start: 0, end: 10, amount: 2 })).toBe(
            10,
        );
    });
});

describe("interpolateSmoothstep invalid input", () => {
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
        expect(interpolateSmoothstep({ start, end, amount })).toBeUndefined();
    });
});
