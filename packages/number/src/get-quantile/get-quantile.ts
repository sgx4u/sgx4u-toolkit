import type { GetQuantileArgumentsType } from "./get-quantile.type.js";
import { defaultQuantileMethod } from "../constants/number-defaults.constants.js";
import {
    assertProbability,
    assertQuantileMethod,
    quantileOf,
} from "../utils/quantile.util.js";

/**
 * Returns a quantile for a probability from 0 to 1. The default method is `linear`.
 *
 * @throws {@link RangeError} When `probability` is outside 0 to 1 or `method` is unknown.
 */
export function getQuantile(
    getQuantileArguments: GetQuantileArgumentsType,
): number | undefined {
    const method = getQuantileArguments.method ?? defaultQuantileMethod;
    assertProbability({
        probability: getQuantileArguments.probability,
        functionName: "getQuantile",
    });
    assertQuantileMethod({ method, functionName: "getQuantile" });

    return quantileOf({
        values: getQuantileArguments.values,
        probability: getQuantileArguments.probability,
        method,
    });
}
