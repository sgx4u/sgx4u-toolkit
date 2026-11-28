import type { QuartilesType } from "../types/quartiles.type.js";
import { getPercentile } from "../get-percentile/get-percentile.js";

/** Returns the 25%, 50%, and 75% points using the linear quantile method. */
export function getQuartiles(
    values: readonly number[],
): QuartilesType | undefined {
    const lower = getPercentile({ values, percentile: 25 });
    const median = getPercentile({ values, percentile: 50 });
    const upper = getPercentile({ values, percentile: 75 });
    if (lower === undefined || median === undefined || upper === undefined) {
        return undefined;
    }

    return { lower, median, upper };
}
