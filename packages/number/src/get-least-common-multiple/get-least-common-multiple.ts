import { leastCommonMultipleOf } from "../utils/divisors.util.js";

/**
 * Returns the non-negative least common multiple of two or more safe integers. The result is `undefined` when it would exceed `Number.MAX_SAFE_INTEGER`.
 */
export function getLeastCommonMultiple(parameters: {
    values: readonly number[];
}): number | undefined {
    return leastCommonMultipleOf(parameters.values);
}
