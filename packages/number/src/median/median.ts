import { midpointOf } from "../utils/quantile.util.js";

/**
 * Returns the median of a copy of `values`. The input is not mutated. An empty list or a non-finite value returns `undefined`.
 */
export function median(values: readonly number[]): number | undefined {
    for (const value of values) {
        if (!Number.isFinite(value)) return undefined;
    }

    const sorted = [...values].sort((left, right) => left - right);
    const middle = Math.floor(sorted.length / 2);
    const upper = sorted[middle];
    if (upper === undefined || sorted.length % 2 === 1) return upper;

    const lower = sorted[middle - 1] ?? upper;

    return midpointOf({ lower, upper });
}
