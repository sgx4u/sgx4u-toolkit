import type { QuantileMethodType } from "../types/quantile-method.type.js";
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
export function getPercentile(parameters: {
    values: readonly number[];
    percentile: number;
    method?: QuantileMethodType;
}): number | undefined {
    const method = parameters.method ?? defaultQuantileMethod;
    assertPercentile(parameters.percentile);
    assertQuantileMethod({ method });

    return quantileOf({
        values: parameters.values,
        probability: parameters.percentile / 100,
        method,
    });
}
