import type { GetVarianceArgumentsType } from "./get-variance.type.js";
import { mean } from "../mean/mean.js";
import { sumPrecise } from "../sum-precise/sum-precise.js";

/**
 * Returns the variance. `sample` defaults to `true` and divides by `n - 1`. A sample with fewer than two values returns `undefined`. Population variance needs at least one value.
 */
export function getVariance(
    getVarianceArguments: GetVarianceArgumentsType,
): number | undefined {
    const sample = getVarianceArguments.sample ?? true;
    const values = getVarianceArguments.values;
    if (values.length === 0 || (sample && values.length < 2)) return undefined;

    const average = mean(values);
    if (average === undefined) return undefined;

    const squares = values.map((value) => (value - average) ** 2);
    const total = sumPrecise(squares);
    if (total === undefined) return undefined;

    return total / (sample ? values.length - 1 : values.length);
}
