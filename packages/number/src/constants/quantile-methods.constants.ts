import type { QuantileMethodType } from "../types/quantile-method.type.js";

/** Every quantile method this package accepts. */
export const quantileMethods: readonly QuantileMethodType[] = [
    "linear",
    "inclusive",
    "exclusive",
    "nearest",
    "lower",
    "higher",
    "midpoint",
];
