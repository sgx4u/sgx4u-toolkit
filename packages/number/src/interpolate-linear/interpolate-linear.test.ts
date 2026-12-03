import { describe, expect, it } from "vitest";
import { assert, double, integer, property } from "fast-check";
import { interpolateLinear } from "../index.js";

describe("interpolateLinear", () => {
    it("covers the documented behavior", () => {
        expect(interpolateLinear({ start: 0, end: 10, amount: 0 })).toBe(0);
        expect(interpolateLinear({ start: 0, end: 10, amount: 1 })).toBe(10);
        expect(interpolateLinear({ start: 0, end: 10, amount: 2 })).toBe(20);
        expect(
            interpolateLinear({ start: Number.NaN, end: 1, amount: 0 }),
        ).toBeUndefined();
        assert(
            property(
                integer({ min: -1000, max: 1000 }),
                integer({ min: -1000, max: 1000 }),
                (start, end) => {
                    expect(interpolateLinear({ start, end, amount: 0 })).toBe(
                        start,
                    );
                    expect(interpolateLinear({ start, end, amount: 1 })).toBe(
                        end,
                    );
                },
            ),
            { numRuns: 40, seed: 20_261_130 },
        );
    });
});

describe("interpolateLinear at the ends and the edges of the double range", () => {
    it("returns end exactly at amount 1, even when the difference rounds", () => {
        expect(interpolateLinear({ start: 1e16, end: 1, amount: 1 })).toBe(1);
    });

    it("returns end exactly at amount 1 and start at amount 0 for any pair", () => {
        assert(
            property(
                double({ noNaN: true, noDefaultInfinity: true }),
                double({ noNaN: true, noDefaultInfinity: true }),
                (start, end) => {
                    expect(interpolateLinear({ start, end, amount: 1 })).toBe(
                        end,
                    );
                    expect(interpolateLinear({ start, end, amount: 0 })).toBe(
                        start,
                    );
                },
            ),
            { numRuns: 200, seed: 20_261_203 },
        );
    });

    it("stays inside the segment for any amount in [0, 1]", () => {
        assert(
            property(
                double({ noNaN: true, noDefaultInfinity: true }),
                double({ noNaN: true, noDefaultInfinity: true }),
                double({ min: 0, max: 1, noNaN: true }),
                (start, end, amount) => {
                    const result = interpolateLinear({ start, end, amount });

                    expect(result).toBeGreaterThanOrEqual(Math.min(start, end));
                    expect(result).toBeLessThanOrEqual(Math.max(start, end));
                },
            ),
            { numRuns: 200, seed: 20_261_203 },
        );
    });

    it("finds the middle of a segment wider than the largest double", () => {
        expect(
            interpolateLinear({
                start: -Number.MAX_VALUE,
                end: Number.MAX_VALUE,
                amount: 0.5,
            }),
        ).toBe(0);
    });

    it("returns undefined when extrapolating leaves the double range", () => {
        expect(
            interpolateLinear({ start: 0, end: Number.MAX_VALUE, amount: 2 }),
        ).toBeUndefined();
    });
});
