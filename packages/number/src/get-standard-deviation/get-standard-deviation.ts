import type { GetStandardDeviationArgumentsType } from "./get-standard-deviation.type.js";
import { getVariance } from "../get-variance/get-variance.js";

/** Returns the square root of {@link getVariance}. */
export function getStandardDeviation(
    getStandardDeviationArguments: GetStandardDeviationArgumentsType,
): number | undefined {
    const variance = getVariance(getStandardDeviationArguments);
    if (variance === undefined) return undefined;

    return Math.sqrt(variance);
}
