import { describe, expect, it } from "vitest";
import { remapRange } from "../index.js";

describe("remapRange", () => {
    it("covers the documented behavior", () => {
        expect(
            remapRange({
                value: 5,
                fromStart: 0,
                fromEnd: 10,
                toStart: 0,
                toEnd: 100,
            }),
        ).toBe(50);
        expect(
            remapRange({
                value: 15,
                fromStart: 0,
                fromEnd: 10,
                toStart: 0,
                toEnd: 100,
                clamp: true,
            }),
        ).toBe(100);
        expect(
            remapRange({
                value: 0,
                fromStart: 0,
                fromEnd: 0,
                toStart: 4,
                toEnd: 9,
            }),
        ).toBe(4);
        expect(
            remapRange({
                value: 1,
                fromStart: 0,
                fromEnd: 0,
                toStart: 4,
                toEnd: 9,
            }),
        ).toBeUndefined();
        expect(
            remapRange({
                value: Number.NaN,
                fromStart: 0,
                fromEnd: 1,
                toStart: 0,
                toEnd: 1,
            }),
        ).toBeUndefined();
    });
});

describe("remapRange in depth", () => {
    it.each([
        {
            scenario: "a reversed source range",
            value: 2,
            fromStart: 10,
            fromEnd: 0,
            toStart: 0,
            toEnd: 100,
            expected: 80,
        },
        {
            scenario: "a reversed target range",
            value: 2.5,
            fromStart: 0,
            fromEnd: 10,
            toStart: 100,
            toEnd: 0,
            expected: 75,
        },
        {
            scenario: "negative ranges",
            value: -5,
            fromStart: -10,
            fromEnd: 0,
            toStart: 0,
            toEnd: 10,
            expected: 5,
        },
        {
            scenario: "a value outside the source range, extrapolated",
            value: 20,
            fromStart: 0,
            fromEnd: 10,
            toStart: 0,
            toEnd: 100,
            expected: 200,
        },
        {
            scenario: "the source start",
            value: 0,
            fromStart: 0,
            fromEnd: 10,
            toStart: 5,
            toEnd: 15,
            expected: 5,
        },
        {
            scenario: "the source end",
            value: 10,
            fromStart: 0,
            fromEnd: 10,
            toStart: 5,
            toEnd: 15,
            expected: 15,
        },
    ])("maps $scenario", ({ expected, ...parameters }) => {
        expect(remapRange(parameters)).toBeCloseTo(expected, 12);
    });

    it.each([
        { scenario: "above a reversed range", value: 50, expected: 0 },
        { scenario: "below a reversed range", value: -50, expected: 100 },
    ])("clamps a value $scenario", ({ value, expected }) => {
        expect(
            remapRange({
                value,
                fromStart: 10,
                fromEnd: 0,
                toStart: 0,
                toEnd: 100,
                clamp: true,
            }),
        ).toBeCloseTo(expected, 12);
    });

    it.each([
        {
            scenario: "a NaN value",
            value: Number.NaN,
            fromStart: 0,
            fromEnd: 1,
        },
        {
            scenario: "an infinite bound",
            value: 1,
            fromStart: 0,
            fromEnd: Number.POSITIVE_INFINITY,
        },
        {
            scenario: "a zero-length source with a different value",
            value: 3,
            fromStart: 2,
            fromEnd: 2,
        },
    ])("returns undefined for $scenario", ({ value, fromStart, fromEnd }) => {
        expect(
            remapRange({ value, fromStart, fromEnd, toStart: 0, toEnd: 1 }),
        ).toBeUndefined();
    });
});

describe("remapRange edge cases", () => {
    it.each([
        {
            scenario: "a clamped value below the source range",
            parameters: {
                value: -5,
                fromStart: 0,
                fromEnd: 10,
                toStart: 0,
                toEnd: 100,
                clamp: true,
            },
            expected: 0,
        },
        {
            scenario: "a clamped value above a reversed source range",
            parameters: {
                value: 50,
                fromStart: 10,
                fromEnd: 0,
                toStart: 0,
                toEnd: 100,
                clamp: true,
            },
            expected: 0,
        },
        {
            scenario: "an unclamped value beyond the range",
            parameters: {
                value: 20,
                fromStart: 0,
                fromEnd: 10,
                toStart: 0,
                toEnd: 100,
            },
            expected: 200,
        },
        {
            scenario: "a reversed target range",
            parameters: {
                value: 2.5,
                fromStart: 0,
                fromEnd: 10,
                toStart: 100,
                toEnd: 0,
            },
            expected: 75,
        },
        {
            scenario: "an empty source range at its value",
            parameters: {
                value: 3,
                fromStart: 3,
                fromEnd: 3,
                toStart: 9,
                toEnd: 20,
            },
            expected: 9,
        },
        {
            scenario: "an empty source range at another value",
            parameters: {
                value: 4,
                fromStart: 3,
                fromEnd: 3,
                toStart: 9,
                toEnd: 20,
            },
            expected: undefined,
        },
        {
            scenario: "a non-finite value",
            parameters: {
                value: Number.NaN,
                fromStart: 0,
                fromEnd: 1,
                toStart: 0,
                toEnd: 1,
            },
            expected: undefined,
        },
    ])("handles $scenario", ({ parameters, expected }) => {
        expect(remapRange(parameters)).toBe(expected);
    });
});

describe("remapRange edge cases", () => {
    it.each([
        {
            scenario: "a clamped value below the source range",
            parameters: {
                value: -5,
                fromStart: 0,
                fromEnd: 10,
                toStart: 0,
                toEnd: 100,
                clamp: true,
            },
            expected: 0,
        },
        {
            scenario: "a clamped value above a reversed source range",
            parameters: {
                value: 50,
                fromStart: 10,
                fromEnd: 0,
                toStart: 0,
                toEnd: 100,
                clamp: true,
            },
            expected: 0,
        },
        {
            scenario: "an unclamped value beyond the range",
            parameters: {
                value: 20,
                fromStart: 0,
                fromEnd: 10,
                toStart: 0,
                toEnd: 100,
            },
            expected: 200,
        },
        {
            scenario: "a reversed target range",
            parameters: {
                value: 2.5,
                fromStart: 0,
                fromEnd: 10,
                toStart: 100,
                toEnd: 0,
            },
            expected: 75,
        },
        {
            scenario: "an empty source range at its value",
            parameters: {
                value: 3,
                fromStart: 3,
                fromEnd: 3,
                toStart: 9,
                toEnd: 20,
            },
            expected: 9,
        },
        {
            scenario: "an empty source range at another value",
            parameters: {
                value: 4,
                fromStart: 3,
                fromEnd: 3,
                toStart: 9,
                toEnd: 20,
            },
            expected: undefined,
        },
        {
            scenario: "a non-finite value",
            parameters: {
                value: Number.NaN,
                fromStart: 0,
                fromEnd: 1,
                toStart: 0,
                toEnd: 1,
            },
            expected: undefined,
        },
    ])("handles $scenario", ({ parameters, expected }) => {
        expect(remapRange(parameters)).toBe(expected);
    });
});
