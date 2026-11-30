import type { IncreaseByPercentageArgumentsType } from "./increase-by-percentage.type.js";
import { addDecimal } from "../utils/decimal-arithmetic.util.js";
import { applyPercentage } from "../apply-percentage/apply-percentage.js";

/** Adds a percentage of `value` to `value`. */
export function increaseByPercentage(
    increaseByPercentageArguments: IncreaseByPercentageArgumentsType,
): number | undefined {
    const delta = applyPercentage(increaseByPercentageArguments);
    if (delta === undefined) return undefined;

    return addDecimal({
        first: increaseByPercentageArguments.value,
        second: delta,
    });
}
