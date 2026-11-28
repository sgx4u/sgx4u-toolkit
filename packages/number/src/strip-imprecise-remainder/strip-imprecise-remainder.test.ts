import { describe, expect, it } from "vitest";
import { stripImpreciseRemainder } from "../index.js";

describe("stripImpreciseRemainder", () => {
    it("covers the documented behavior", () => {
        expect(stripImpreciseRemainder(0.1 + 0.2)).toBe(0.3);
        expect(stripImpreciseRemainder(0.09999999999999998)).toBe(0.1);
        expect(stripImpreciseRemainder(1 / 3)).toBe(1 / 3);
        expect(stripImpreciseRemainder(Number.NaN)).toBeUndefined();
        expect(Object.is(stripImpreciseRemainder(-0), -0)).toBe(true);
    });
});

describe("stripImpreciseRemainder in depth", () => {
    it.each([
        { scenario: "the classic 0.1 + 0.2", value: 0.1 + 0.2, expected: 0.3 },
        { scenario: "0.3 - 0.1", value: 0.3 - 0.1, expected: 0.2 },
        { scenario: "1.1 * 3", value: 1.1 * 3, expected: 3.3 },
        {
            scenario: "a negative artifact",
            value: -(0.1 + 0.2),
            expected: -0.3,
        },
        {
            scenario: "a large artifact",
            value: 1234.5 + 0.1 + 0.2,
            expected: 1234.8,
        },
    ])("cleans $scenario", ({ value, expected }) => {
        expect(stripImpreciseRemainder(value)).toBe(expected);
    });

    it.each([
        { scenario: "an integer", value: 42 },
        { scenario: "a short decimal", value: 0.25 },
        { scenario: "a genuine long fraction", value: 1 / 3 },
        { scenario: "pi", value: Math.PI },
        { scenario: "a tiny number", value: 1e-300 },
        { scenario: "a very large number", value: 1e300 },
        { scenario: "zero", value: 0 },
    ])("leaves $scenario unchanged", ({ value }) => {
        expect(stripImpreciseRemainder(value)).toBe(value);
    });

    it.each([
        { scenario: "Infinity", value: Number.POSITIVE_INFINITY },
        { scenario: "negative Infinity", value: Number.NEGATIVE_INFINITY },
    ])("returns undefined for $scenario", ({ value }) => {
        expect(stripImpreciseRemainder(value)).toBeUndefined();
    });
});
