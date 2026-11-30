import type { GetGreatestCommonDivisorArgumentsType } from "./get-greatest-common-divisor.type.js";
import { greatestCommonDivisorOf } from "../utils/divisors.util.js";

/**
 * Returns the non-negative greatest common divisor of two or more safe integers.
 */
export function getGreatestCommonDivisor(
    getGreatestCommonDivisorArguments: GetGreatestCommonDivisorArgumentsType,
): number | undefined {
    return greatestCommonDivisorOf(getGreatestCommonDivisorArguments.values);
}
