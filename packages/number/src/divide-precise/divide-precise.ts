import type { DividePreciseArgumentsType } from "./divide-precise.type.js";
import { divideDecimal } from "../utils/decimal-arithmetic.util.js";

/**
 * Divides two decimal values. A divisor of `0` or `-0` returns `undefined`. A repeating result is rounded to 15 fractional digits, ties away from zero.
 */
export function dividePrecise(
    dividePreciseArguments: DividePreciseArgumentsType,
): number | undefined {
    return divideDecimal({
        first: dividePreciseArguments.first,
        second: dividePreciseArguments.second,
    });
}
