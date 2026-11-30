import type { QuantileMethodType } from "../types/quantile-method.type.js";

/** Arguments for `getPercentile`. */
export type GetPercentileArgumentsType = {
    /**
     * The sample. A non-finite value returns `undefined`.
     */
    values: readonly number[];
    /**
     * Percentile from 0 to 100.
     */
    percentile: number;
    /**
     * How the quantile is chosen from the ordered sample.
     *
     * @defaultValue `"linear"`
     */
    method?: QuantileMethodType;
};
