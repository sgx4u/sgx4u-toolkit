import { readFloatComponents } from "./float-bits.util.js";

/** An exact sum as `sign * magnitude * 2^exponent`. */
type ExactSumType = {
    sign: 1 | -1;
    magnitude: bigint;
    exponent: number;
};

/**
 * Adds finite doubles without rounding.
 *
 * The caller passes a non-empty list of finite values. The magnitude is `0n`
 * for a sum of zero, and the sign is `-1` for that sum only when every item
 * is `-0`.
 */
export function readExactSum(values: readonly number[]): ExactSumType {
    const terms: ReturnType<typeof readFloatComponents>[] = [];
    let minimumExponent = 0;
    let everyItemIsNegativeZero = true;
    for (const value of values) {
        if (!Object.is(value, -0)) {
            everyItemIsNegativeZero = false;
        }

        const components = readFloatComponents(value);
        terms.push(components);
        if (
            components.significand !== 0n &&
            components.exponent < minimumExponent
        ) {
            minimumExponent = components.exponent;
        }
    }

    let total = 0n;
    for (const term of terms) {
        const shift = term.exponent - minimumExponent;
        const magnitude = term.significand << BigInt(shift);
        total += term.sign === -1 ? -magnitude : magnitude;
    }

    if (total === 0n) {
        return {
            sign: everyItemIsNegativeZero ? -1 : 1,
            magnitude: 0n,
            exponent: minimumExponent,
        };
    }

    return {
        sign: total < 0n ? -1 : 1,
        magnitude: total < 0n ? -total : total,
        exponent: minimumExponent,
    };
}
