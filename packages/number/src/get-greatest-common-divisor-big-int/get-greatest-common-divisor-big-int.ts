import type { GetGreatestCommonDivisorBigIntArgumentsType } from "./get-greatest-common-divisor-big-int.type.js";
import { greatestCommonDivisorOfBigInt } from "../utils/divisors.util.js";

/** Returns the non-negative greatest common divisor of two or more bigints. */
export function getGreatestCommonDivisorBigInt(
    getGreatestCommonDivisorBigIntArguments: GetGreatestCommonDivisorBigIntArgumentsType,
): bigint | undefined {
    return greatestCommonDivisorOfBigInt(
        getGreatestCommonDivisorBigIntArguments.values,
    );
}
