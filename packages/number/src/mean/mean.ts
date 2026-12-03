import { readExactSum } from "../utils/exact-sum.util.js";
import {
    numberFromRatio,
    numberFromScaledInteger,
} from "../utils/float-bits.util.js";

/**
 * Returns the arithmetic mean, rounded once from the exact values. An empty list, a non-finite value, or a sum that overflows a double returns `undefined`.
 */
export function mean(values: readonly number[]): number | undefined {
    if (values.length === 0) return undefined;

    for (const value of values) {
        if (!Number.isFinite(value)) return undefined;
    }

    const total = readExactSum(values);
    if (total.magnitude === 0n) return 0;
    if (!Number.isFinite(numberFromScaledInteger(total))) return undefined;

    return numberFromRatio({
        ...total,
        denominator: BigInt(values.length),
    });
}
