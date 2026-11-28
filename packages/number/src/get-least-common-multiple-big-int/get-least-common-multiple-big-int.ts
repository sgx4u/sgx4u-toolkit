import { leastCommonMultipleOfBigInt } from "../utils/divisors.util.js";

/** Returns the non-negative least common multiple of two or more bigints. */
export function getLeastCommonMultipleBigInt(parameters: {
    values: readonly bigint[];
}): bigint | undefined {
    return leastCommonMultipleOfBigInt(parameters.values);
}
