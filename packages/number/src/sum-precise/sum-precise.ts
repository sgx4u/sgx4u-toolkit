import {
    numberFromScaledInteger,
    readFloatComponents,
} from "../utils/float-bits.util.js";

/**
 * Returns the correctly rounded sum of the exact double values. An empty list is `0`, unlike `Math.sumPrecise`, which returns `-0`. When `Math.sumPrecise` exists it is used for a non-empty list.
 *
 * @example
 * sumPrecise([1e20, 0.1, -1e20]);
 */
export function sumPrecise(values: readonly number[]): number | undefined {
    if (values.length === 0) return 0;

    for (const value of values) {
        if (!Number.isFinite(value)) return undefined;
    }

    const math = Math as Math & {
        sumPrecise?: (items: Iterable<number>) => number;
    };
    if (typeof math.sumPrecise === "function") return math.sumPrecise(values);

    return sumExact(values);
}

type SignedTermType = {
    sign: 1 | -1;
    significand: bigint;
    exponent: number;
};

/**
 * Correctly rounded sum of the exact values of finite doubles.
 *
 * The caller passes a non-empty list of finite values. A mathematical sum
 * of zero is `-0` only when every item is `-0`.
 */
function sumExact(values: readonly number[]): number {
    const terms: SignedTermType[] = [];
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

    if (terms.every((term) => term.significand === 0n)) {
        return everyItemIsNegativeZero ? -0 : 0;
    }
    let total = 0n;
    for (const term of terms) {
        const shift = term.exponent - minimumExponent;
        const magnitude = term.significand << BigInt(shift);
        total += term.sign === -1 ? -magnitude : magnitude;
    }

    if (total === 0n) return 0;

    const sign: 1 | -1 = total < 0n ? -1 : 1;
    return numberFromScaledInteger({
        sign,
        magnitude: total < 0n ? -total : total,
        exponent: minimumExponent,
    });
}
