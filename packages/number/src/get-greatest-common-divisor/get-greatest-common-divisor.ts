import { greatestCommonDivisorOf } from "../utils/divisors.util.js";

/**
 * Returns the non-negative greatest common divisor of two or more safe integers.
 */
export function getGreatestCommonDivisor(parameters: {
    values: readonly number[];
}): number | undefined {
    return greatestCommonDivisorOf(parameters.values);
}
