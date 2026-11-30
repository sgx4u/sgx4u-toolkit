import type { GetLeastCommonMultipleArgumentsType } from "./get-least-common-multiple.type.js";
import { leastCommonMultipleOf } from "../utils/divisors.util.js";

/**
 * Returns the non-negative least common multiple of two or more safe integers. The result is `undefined` when it would exceed `Number.MAX_SAFE_INTEGER`.
 */
export function getLeastCommonMultiple(
    getLeastCommonMultipleArguments: GetLeastCommonMultipleArgumentsType,
): number | undefined {
    return leastCommonMultipleOf(getLeastCommonMultipleArguments.values);
}
