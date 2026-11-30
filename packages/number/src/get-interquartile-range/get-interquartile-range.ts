import { getQuartiles } from "../get-quartiles/get-quartiles.js";

/** Returns the distance between the upper and lower quartiles. */
export function getInterquartileRange(
    values: readonly number[],
): number | undefined {
    const quartiles = getQuartiles(values);
    if (quartiles === undefined) return undefined;

    return quartiles.upper - quartiles.lower;
}
