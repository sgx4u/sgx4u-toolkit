import type { GetPercentageChangeArgumentsType } from "./get-percentage-change.type.js";
import {
    divideDecimal,
    multiplyDecimal,
    subtractDecimal,
} from "../utils/decimal-arithmetic.util.js";

/**
 * Returns `100 * (to - from) / from`. A `from` of zero returns `undefined`.
 */
export function getPercentageChange(
    getPercentageChangeArguments: GetPercentageChangeArgumentsType,
): number | undefined {
    const difference = subtractDecimal({
        first: getPercentageChangeArguments.to,
        second: getPercentageChangeArguments.from,
    });
    if (difference === undefined) return undefined;

    const scaled = multiplyDecimal({ first: difference, second: 100 });
    if (scaled === undefined) return undefined;

    return divideDecimal({
        first: scaled,
        second: getPercentageChangeArguments.from,
    });
}
