import type { QuantileMethodType } from "../types/quantile-method.type.js";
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
export function getQuantile(parameters: {
    values: readonly number[];
    probability: number;
    method?: QuantileMethodType;
}): number | undefined {
    const method = parameters.method ?? defaultQuantileMethod;
    assertProbability(parameters.probability);
    assertQuantileMethod({ method });

    return quantileOf({
        values: parameters.values,
        probability: parameters.probability,
        method,
    });
}
