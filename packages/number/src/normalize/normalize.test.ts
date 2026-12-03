import { describe, expect, it } from "vitest";
import { normalize } from "../index.js";

describe("normalize", () => {
    it("covers the documented behavior", () => {
        expect(normalize({ value: 5, start: 0, end: 10 })).toBe(0.5);
        expect(normalize({ value: 2, start: 2, end: 2 })).toBe(0);
        expect(normalize({ value: 3, start: 2, end: 2 })).toBeUndefined();
    });
});

describe("normalize in depth", () => {
    it.each([
        { scenario: "the start", value: 0, start: 0, end: 10, expected: 0 },
        { scenario: "the end", value: 10, start: 0, end: 10, expected: 1 },
        {
            scenario: "a value below the start, without clamping",
            value: -5,
            start: 0,
            end: 10,
            expected: -0.5,
        },
        {
            scenario: "a value above the end, without clamping",
            value: 20,
            start: 0,
            end: 10,
            expected: 2,
        },
        {
            scenario: "a reversed range",
            value: 2,
            start: 10,
            end: 0,
            expected: 0.8,
        },
        {
            scenario: "a negative range",
            value: -15,
            start: -20,
            end: -10,
            expected: 0.5,
        },
    ])("maps $scenario", ({ value, start, end, expected }) => {
        expect(normalize({ value, start, end })).toBeCloseTo(expected, 12);
    });

    it("returns undefined for a non-finite value", () => {
        expect(
            normalize({ value: Number.NaN, start: 0, end: 1 }),
        ).toBeUndefined();
    });
});

describe("normalize near the edge of the double range", () => {
    it.each([
        {
            scenario: "a range wider than the largest double",
            value: 0,
            start: -Number.MAX_VALUE,
            end: Number.MAX_VALUE,
            expected: 0.5,
        },
        {
            scenario: "an end that overflows when subtracted",
            value: 1e308,
            start: -1e308,
            end: 1e308,
            expected: 1,
        },
    ])(
        "returns a number, not NaN, for $scenario",
        ({ value, start, end, expected }) => {
            expect(normalize({ value, start, end })).toBe(expected);
        },
    );
});
