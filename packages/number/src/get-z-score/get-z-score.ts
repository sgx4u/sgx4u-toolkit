import type { GetZScoreArgumentsType } from "./get-z-score.type.js";
import { getStandardDeviation } from "../get-standard-deviation/get-standard-deviation.js";
import { mean as meanOf } from "../mean/mean.js";

/**
 * Returns the z-score from `values`, or from `mean` and `standardDeviation`. A deviation of zero returns `undefined`.
 */
export function getZScore(
    getZScoreArguments: GetZScoreArgumentsType,
): number | undefined {
    if (!Number.isFinite(getZScoreArguments.value)) return undefined;

    let center = getZScoreArguments.mean;
    let deviation = getZScoreArguments.standardDeviation;
    if (getZScoreArguments.values !== undefined) {
        center = meanOf(getZScoreArguments.values);
        deviation = getStandardDeviation({
            values: getZScoreArguments.values,
            sample: getZScoreArguments.sample ?? true,
        });
    }

    if (
        center === undefined ||
        deviation === undefined ||
        deviation === 0 ||
        !Number.isFinite(center) ||
        !Number.isFinite(deviation)
    ) {
        return undefined;
    }

    return (getZScoreArguments.value - center) / deviation;
}
