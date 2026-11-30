import type { SubtractPreciseArgumentsType } from "./subtract-precise.type.js";
import { subtractDecimal } from "../utils/decimal-arithmetic.util.js";

/**
 * Subtracts two decimal values. Very large magnitudes or very long fractional parts can still be unrepresentable as a number.
 *
 * @example
 * subtractPrecise({ first: 0.3, second: 0.1 });
 */
export function subtractPrecise(
    subtractPreciseArguments: SubtractPreciseArgumentsType,
): number | undefined {
    return subtractDecimal({
        first: subtractPreciseArguments.first,
        second: subtractPreciseArguments.second,
    });
}
