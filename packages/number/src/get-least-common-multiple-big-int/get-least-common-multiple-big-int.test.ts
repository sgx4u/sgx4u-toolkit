import { describe, expect, it } from "vitest";
import { getLeastCommonMultipleBigInt } from "../index.js";

describe("getLeastCommonMultipleBigInt", () => {
    it("covers the documented behavior", () => {
        expect(getLeastCommonMultipleBigInt({ values: [4n, 6n] })).toBe(12n);
        expect(getLeastCommonMultipleBigInt({ values: [3n] })).toBeUndefined();
    });
});

describe("getLeastCommonMultipleBigInt scenarios", () => {
    it.each([
        {
            scenario: "a positive and a negative value",
            values: [4n, -6n],
            expected: 12n,
        },
        { scenario: "two negative values", values: [-4n, -6n], expected: 12n },
        { scenario: "zero and a value", values: [0n, 5n], expected: 0n },
        { scenario: "a value and zero", values: [5n, 0n], expected: 0n },
        { scenario: "three values", values: [2n, 3n, 4n], expected: 12n },
        {
            scenario: "a result beyond the safe range",
            values: [94906267n, 94906266n],
            expected: 9007199420969022n,
        },
        { scenario: "a single value", values: [4n], expected: undefined },
        { scenario: "no values", values: [], expected: undefined },
    ])("handles $scenario", ({ values, expected }) => {
        expect(getLeastCommonMultipleBigInt({ values })).toBe(expected);
    });
});

describe("getLeastCommonMultipleBigInt with zero", () => {
    it("returns zero when a value is zero", () => {
        expect(getLeastCommonMultipleBigInt({ values: [0n, 4n] })).toBe(0n);
    });
});
