import type { AddPreciseArgumentsType } from "./add-precise.type.js";
import { addDecimal } from "../utils/decimal-arithmetic.util.js";

/**
 * Adds two decimal values so that `0.1 + 0.2` is `0.3`. Very large magnitudes or very long fractional parts can still be unrepresentable as a number.
 */
export function addPrecise(
    addPreciseArguments: AddPreciseArgumentsType,
): number | undefined {
    return addDecimal({
        first: addPreciseArguments.first,
        second: addPreciseArguments.second,
    });
}
