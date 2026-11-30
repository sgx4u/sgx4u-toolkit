import type { DecreaseByPercentageArgumentsType } from "./decrease-by-percentage.type.js";
import { subtractDecimal } from "../utils/decimal-arithmetic.util.js";
import { applyPercentage } from "../apply-percentage/apply-percentage.js";

/** Subtracts a percentage of `value` from `value`. */
export function decreaseByPercentage(
    decreaseByPercentageArguments: DecreaseByPercentageArgumentsType,
): number | undefined {
    const delta = applyPercentage(decreaseByPercentageArguments);
    if (delta === undefined) return undefined;

    return subtractDecimal({
        first: decreaseByPercentageArguments.value,
        second: delta,
    });
}
