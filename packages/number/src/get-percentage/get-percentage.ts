import type { GetPercentageArgumentsType } from "./get-percentage.type.js";
import {
    divideDecimal,
    multiplyDecimal,
} from "../utils/decimal-arithmetic.util.js";

/**
 * Returns `100 * part / whole`, so a quarter of a whole is `25`. A whole of zero returns `undefined`.
 */
export function getPercentage(
    getPercentageArguments: GetPercentageArgumentsType,
): number | undefined {
    const scaled = multiplyDecimal({
        first: getPercentageArguments.part,
        second: 100,
    });
    if (scaled === undefined) return undefined;

    return divideDecimal({
        first: scaled,
        second: getPercentageArguments.whole,
    });
}
