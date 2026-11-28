import { divideDecimal } from "../utils/decimal-arithmetic.util.js";
import { sumPrecise } from "../sum-precise/sum-precise.js";

/**
 * Returns the arithmetic mean. An empty list returns `undefined`.
 */
export function mean(values: readonly number[]): number | undefined {
    if (values.length === 0) return undefined;

    const total = sumPrecise(values);
    if (total === undefined) return undefined;

    return divideDecimal({ first: total, second: values.length });
}
