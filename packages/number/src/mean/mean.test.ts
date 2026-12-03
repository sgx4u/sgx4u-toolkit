import { assert, double, array, property, pre } from "fast-check";
import { describe, expect, it } from "vitest";
import { mean, sumPrecise } from "../index.js";

describe("mean", () => {
    it("covers the documented behavior", () => {
        expect(mean([1, 2, 3])).toBe(2);
        expect(mean([])).toBeUndefined();
        expect(mean([Number.NaN])).toBeUndefined();
    });
});

/** The exact value of a double in units of `2^-1074`. */
function toUnits(value: number): bigint {
    const view = new DataView(new ArrayBuffer(8));
    view.setFloat64(0, value);
    const bits = view.getBigUint64(0);
    const exponent = Number((bits >> 52n) & 0x7ffn);
    const fraction = bits & 0xfffffffffffffn;
    const magnitude =
        exponent === 0
            ? fraction
            : (fraction | (1n << 52n)) << BigInt(exponent - 1);

    return bits >> 63n === 1n ? -magnitude : magnitude;
}

/** The adjacent double farther from zero, or toward it when `outward` is false. */
function neighbor(value: number, outward: boolean): number {
    if (value === 0) return outward ? Number.MIN_VALUE : -Number.MIN_VALUE;

    const view = new DataView(new ArrayBuffer(8));
    view.setFloat64(0, value);
    view.setBigUint64(0, view.getBigUint64(0) + (outward ? 1n : -1n));

    return view.getFloat64(0);
}

describe("mean rounds once from the exact values", () => {
    it.each([
        {
            scenario: "a third that decimal division would round early",
            values: [1, 2, 2],
            expected: 5 / 3,
        },
        { scenario: "two thirds", values: [1, 1, 0], expected: 2 / 3 },
        {
            scenario: "doubles that a plain sum would round early",
            values: [0.1, 0.2, 0.4],
            expected: 0.23333333333333334,
        },
        {
            scenario: "values that cancel",
            values: [1e308, -1e308, 3],
            expected: 1,
        },
        { scenario: "a single value", values: [-7.25], expected: -7.25 },
        { scenario: "negative zero", values: [-0, -0], expected: 0 },
    ])("returns the nearest double for $scenario", ({ values, expected }) => {
        expect(mean(values)).toBe(expected);
    });

    it.each([
        {
            scenario: "a tie to an even subnormal",
            values: [3 * Number.MIN_VALUE, 0],
            expected: 2 * Number.MIN_VALUE,
        },
        {
            scenario: "a tie that rounds down to zero",
            values: [Number.MIN_VALUE, 0],
            expected: 0,
        },
        {
            scenario: "just over a tie",
            values: [Number.MIN_VALUE, Number.MIN_VALUE, 0],
            expected: Number.MIN_VALUE,
        },
        {
            scenario: "a third of a unit",
            values: [Number.MIN_VALUE, 0, 0],
            expected: 0,
        },
        {
            scenario: "a negative third of a unit",
            values: [-Number.MIN_VALUE, 0, 0],
            expected: -0,
        },
    ])(
        "handles $scenario at the bottom of the double range",
        ({ values, expected }) => {
            expect(mean(values)).toBe(expected);
        },
    );

    it("returns undefined when the sum overflows a double", () => {
        expect(mean([Number.MAX_VALUE, Number.MAX_VALUE])).toBeUndefined();
    });

    it("is never farther from the exact mean than a neighboring double", () => {
        assert(
            property(
                array(double({ noNaN: true, noDefaultInfinity: true }), {
                    minLength: 1,
                    maxLength: 9,
                }),
                (values) => {
                    pre(Number.isFinite(sumPrecise(values)));

                    const actual = mean(values);
                    expect(actual).toBeDefined();

                    const count = BigInt(values.length);
                    const total = values.reduce(
                        (sum, value) => sum + toUnits(value),
                        0n,
                    );
                    const error = (candidate: number): bigint => {
                        const difference = toUnits(candidate) * count - total;

                        return difference < 0n ? -difference : difference;
                    };
                    const best = error(actual as number);
                    expect(best).toBeLessThanOrEqual(
                        error(neighbor(actual as number, true)),
                    );
                    expect(best).toBeLessThanOrEqual(
                        error(neighbor(actual as number, false)),
                    );
                },
            ),
            { numRuns: 500, seed: 20_261_203 },
        );
    });
});
