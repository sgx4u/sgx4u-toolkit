import { getQuartiles } from "../get-quartiles/get-quartiles.js";

export function getInterquartileRange(
    values: readonly number[],
): number | undefined {
    const quartiles = getQuartiles(values);
    if (quartiles === undefined) return undefined;

    return quartiles.upper - quartiles.lower;
}
