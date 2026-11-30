import type { FromFractionArgumentsType } from "./from-fraction.type.js";
import { divideDecimal } from "../utils/decimal-arithmetic.util.js";

/**
 * Divides a numerator by a denominator. A denominator of zero returns `undefined`.
 */
export function fromFraction(
    fromFractionArguments: FromFractionArgumentsType,
): number | undefined {
    if (
        !Number.isFinite(fromFractionArguments.numerator) ||
        !Number.isFinite(fromFractionArguments.denominator) ||
        fromFractionArguments.denominator === 0
    ) {
        return undefined;
    }

    return divideDecimal({
        first: fromFractionArguments.numerator,
        second: fromFractionArguments.denominator,
    });
}
