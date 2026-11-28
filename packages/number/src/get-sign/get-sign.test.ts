import { describe, expect, it } from "vitest";
import { getSign } from "../index.js";

describe("getSign", () => {
    it("covers the documented behavior", () => {
        expect(getSign(-4)).toBe(-1);
        expect(getSign(4)).toBe(1);
        expect(Object.is(getSign(-0), -0)).toBe(true);
        expect(getSign(Number.POSITIVE_INFINITY)).toBeUndefined();
    });
});

describe("getSign in depth", () => {
    it.each([
        {
            scenario: "a tiny positive number",
            value: Number.MIN_VALUE,
            expected: 1,
        },
        { scenario: "a large negative number", value: -1e300, expected: -1 },
        { scenario: "positive zero", value: 0, expected: 0 },
        { scenario: "a positive decimal", value: 0.001, expected: 1 },
    ])("returns the sign of $scenario", ({ value, expected }) => {
        expect(getSign(value)).toBe(expected);
    });

    it("keeps the sign of positive zero distinct from negative zero", () => {
        expect(Object.is(getSign(0), 0)).toBe(true);
        expect(Object.is(getSign(-0), -0)).toBe(true);
    });

    it.each([
        { scenario: "NaN", value: Number.NaN },
        { scenario: "negative Infinity", value: Number.NEGATIVE_INFINITY },
    ])("returns undefined for $scenario", ({ value }) => {
        expect(getSign(value)).toBeUndefined();
    });
});
