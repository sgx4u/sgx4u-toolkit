import type { GetLeastCommonMultipleBigIntArgumentsType } from "./get-least-common-multiple-big-int.type.js";
import { leastCommonMultipleOfBigInt } from "../utils/divisors.util.js";

/** Returns the non-negative least common multiple of two or more bigints. */
export function getLeastCommonMultipleBigInt(
    getLeastCommonMultipleBigIntArguments: GetLeastCommonMultipleBigIntArgumentsType,
): bigint | undefined {
    return leastCommonMultipleOfBigInt(
        getLeastCommonMultipleBigIntArguments.values,
    );
}
