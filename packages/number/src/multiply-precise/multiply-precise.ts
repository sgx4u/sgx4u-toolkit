import type { MultiplyPreciseArgumentsType } from "./multiply-precise.type.js";
import { multiplyDecimal } from "../utils/decimal-arithmetic.util.js";

/**
 * Multiplies two decimal values. Very large magnitudes or very long fractional parts can still be unrepresentable as a number.
 *
 * @example
 * multiplyPrecise({ first: 0.1, second: 0.2 });
 */
export function multiplyPrecise(
    multiplyPreciseArguments: MultiplyPreciseArgumentsType,
): number | undefined {
    return multiplyDecimal({
        first: multiplyPreciseArguments.first,
        second: multiplyPreciseArguments.second,
    });
}
