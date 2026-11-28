import { describe, expect, it } from "vitest";
import { getAbsolute } from "../index.js";

describe("getAbsolute", () => {
    it("covers the documented behavior", () => {
        expect(getAbsolute(-4)).toBe(4);
        expect(getAbsolute(-0)).toBe(0);
        expect(getAbsolute(Number.NaN)).toBeUndefined();
    });
});

describe("getAbsolute in depth", () => {
    it.each([
        { scenario: "a negative integer", value: -4, expected: 4 },
        { scenario: "a positive integer", value: 4, expected: 4 },
        { scenario: "a negative decimal", value: -0.5, expected: 0.5 },
        { scenario: "zero", value: 0, expected: 0 },
        {
            scenario: "the smallest positive number",
            value: Number.MIN_VALUE,
            expected: Number.MIN_VALUE,
        },
        {
            scenario: "the most negative finite number",
            value: -Number.MAX_VALUE,
            expected: Number.MAX_VALUE,
        },
    ])("returns the absolute value of $scenario", ({ value, expected }) => {
        expect(getAbsolute(value)).toBe(expected);
    });

    it.each([
        { scenario: "Infinity", value: Number.POSITIVE_INFINITY },
        { scenario: "negative Infinity", value: Number.NEGATIVE_INFINITY },
    ])("returns undefined for $scenario", ({ value }) => {
        expect(getAbsolute(value)).toBeUndefined();
    });

    it("turns -0 into positive zero", () => {
        expect(Object.is(getAbsolute(-0), 0)).toBe(true);
    });
});
