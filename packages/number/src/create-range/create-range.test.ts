import { describe, expect, it } from "vitest";
import { createRange } from "../index.js";

describe("createRange", () => {
    it("covers the documented behavior", () => {
        expect(createRange({ end: 3 })).toEqual([0, 1, 2]);
        expect(createRange({ start: 1, end: 1 })).toEqual([]);
        expect(createRange({ start: 0, end: 0.3, step: 0.1 })).toEqual([
            0, 0.1, 0.2,
        ]);
        expect(createRange({ start: 3, end: 0, step: -1 })).toEqual([3, 2, 1]);
        expect(() => createRange({ end: 2, step: 0 })).toThrow(
            'createRange: expected "step" to be a non-zero number, but received 0.',
        );
        expect(() => createRange({ start: 0, end: 2, step: -1 })).toThrow(
            RangeError,
        );
    });
});

describe("createRange stopping rules", () => {
    it.each([
        {
            scenario: "a step that does not land on the end",
            options: { start: 0, end: 1, step: 0.3 },
            expected: [0, 0.3, 0.6, 0.9],
        },
        {
            scenario: "a descending step",
            options: { start: 3, end: 0, step: -1 },
            expected: [3, 2, 1],
        },
        {
            scenario: "a step too small to change the value",
            options: { start: 1e20, end: 1e21, step: 1 },
            expected: [1e20],
        },
        {
            scenario: "a step that overflows",
            options: { start: 1e308, end: 1.7e308, step: 1e308 },
            expected: [1e308],
        },
        {
            scenario: "equal start and end",
            options: { start: 2, end: 2 },
            expected: [],
        },
    ])("stops correctly for $scenario", ({ options, expected }) => {
        expect(createRange(options)).toEqual(expected);
    });

    it("throws a RangeError for a range above one million values", () => {
        expect(() => createRange({ start: 0, end: 1_000_002 })).toThrow(
            RangeError,
        );
    }, 60_000);

    it.each([
        { scenario: "a zero step", options: { start: 0, end: 5, step: 0 } },
        {
            scenario: "a negative step going up",
            options: { start: 0, end: 5, step: -1 },
        },
        {
            scenario: "a positive step going down",
            options: { start: 5, end: 0, step: 1 },
        },
        {
            scenario: "a non-finite end",
            options: { start: 0, end: Number.POSITIVE_INFINITY },
        },
    ])("throws a RangeError for $scenario", ({ options }) => {
        expect(() => createRange(options)).toThrow(RangeError);
    });
});

describe("createRange with invalid bounds", () => {
    it.each([
        { scenario: "a start above the end", start: 3, end: 0 },
        { scenario: "a NaN start", start: Number.NaN, end: 1 },
    ])("throws a RangeError for $scenario", ({ start, end }) => {
        expect(() => createRange({ start, end })).toThrow(RangeError);
    });
});
