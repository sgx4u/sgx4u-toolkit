import type { NumberExtentType } from "../types/number-extent.type.js";
import { getMaximum } from "../get-maximum/get-maximum.js";
import { getMinimum } from "../get-minimum/get-minimum.js";

/**
 * Returns the minimum and maximum of `values`. Any non-finite value, or an empty list, returns `undefined`.
 */
export function getExtent(
    values: readonly number[],
): NumberExtentType | undefined {
    const minimum = getMinimum(values);
    const maximum = getMaximum(values);
    if (minimum === undefined || maximum === undefined) return undefined;

    return { minimum, maximum };
}
