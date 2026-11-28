import { describe, expect, it } from "vitest";
import { getLeastCommonMultiple } from "../index.js";

describe("getLeastCommonMultiple", () => {
    it("covers the documented behavior", () => {
        expect(getLeastCommonMultiple({ values: [4, 6] })).toBe(12);
        expect(getLeastCommonMultiple({ values: [0, 5] })).toBe(0);
        expect(getLeastCommonMultiple({ values: [3] })).toBeUndefined();
    });
});

describe("getLeastCommonMultiple scenarios", () => {
    it.each([
        { scenario: "two positive integers", values: [4, 6], expected: 12 },
        {
            scenario: "a negative and a positive integer",
            values: [-4, 6],
            expected: 12,
        },
        { scenario: "zero and a number", values: [0, 5], expected: 0 },
        { scenario: "three integers", values: [2, 3, 4], expected: 12 },
        {
            scenario: "a result at the safe limit",
            values: [1, 9007199254740991],
            expected: 9007199254740991,
        },
        {
            scenario: "a result above the safe limit",
            values: [94906267, 94906266],
            expected: undefined,
        },
        {
            scenario: "an overflow before a zero",
            values: [94906267, 94906266, 0],
            expected: undefined,
        },
        { scenario: "a single value", values: [4], expected: undefined },
        { scenario: "no values", values: [], expected: undefined },
        { scenario: "a fraction", values: [1.5, 2], expected: undefined },
        { scenario: "NaN", values: [2, Number.NaN], expected: undefined },
    ])("handles $scenario", ({ values, expected }) => {
        expect(getLeastCommonMultiple({ values })).toBe(expected);
    });
});

describe("getLeastCommonMultiple with zero", () => {
    it("returns zero when a value is zero", () => {
        expect(getLeastCommonMultiple({ values: [0, 4] })).toBe(0);
    });
});
