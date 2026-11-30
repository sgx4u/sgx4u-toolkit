import type { GetPercentileArgumentsType } from "./get-percentile.type.js";
import { defaultQuantileMethod } from "../constants/number-defaults.constants.js";
import {
    assertPercentile,
    assertQuantileMethod,
    quantileOf,
} from "../utils/quantile.util.js";

/**
 * Returns a percentile from 0 to 100. The default method is `linear`, Hyndman-Fan type 7. `inclusive` uses the same positions. `exclusive` is type 6.
 *
 * @throws {@link RangeError} When `percentile` is outside 0 to 100 or `method` is unknown.
 */
export function getPercentile(
    getPercentileArguments: GetPercentileArgumentsType,
): number | undefined {
    const method = getPercentileArguments.method ?? defaultQuantileMethod;
    assertPercentile({
        percentile: getPercentileArguments.percentile,
        functionName: "getPercentile",
    });
    assertQuantileMethod({ method, functionName: "getPercentile" });

    return quantileOf({
        values: getPercentileArguments.values,
        probability: getPercentileArguments.percentile / 100,
        method,
    });
}
