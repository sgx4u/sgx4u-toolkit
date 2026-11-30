import type { QuantileMethodType } from "../types/quantile-method.type.js";

/** Arguments for `getQuantile`. */
export type GetQuantileArgumentsType = {
    /**
     * The sample. A non-finite value returns `undefined`.
     */
    values: readonly number[];
    /**
     * Probability from 0 to 1.
     */
    probability: number;
    /**
     * How the quantile is chosen from the ordered sample.
     *
     * @defaultValue `"linear"`
     */
    method?: QuantileMethodType;
};
