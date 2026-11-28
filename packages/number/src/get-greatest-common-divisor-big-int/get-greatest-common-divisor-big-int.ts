import { greatestCommonDivisorOfBigInt } from "../utils/divisors.util.js";

/** Returns the non-negative greatest common divisor of two or more bigints. */
export function getGreatestCommonDivisorBigInt(parameters: {
    values: readonly bigint[];
}): bigint | undefined {
    return greatestCommonDivisorOfBigInt(parameters.values);
}
