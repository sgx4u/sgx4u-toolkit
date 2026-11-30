import type { ApplyPercentageArgumentsType } from "./apply-percentage.type.js";
import {
    divideDecimal,
    multiplyDecimal,
} from "../utils/decimal-arithmetic.util.js";

/** Returns `value * (percent / 100)`. */
export function applyPercentage(
    applyPercentageArguments: ApplyPercentageArgumentsType,
): number | undefined {
    const ratio = divideDecimal({
        first: applyPercentageArguments.percent,
        second: 100,
    });
    if (ratio === undefined) return undefined;

    return multiplyDecimal({
        first: applyPercentageArguments.value,
        second: ratio,
    });
}
