import { addDecimal } from "../utils/decimal-arithmetic.util.js";

/**
 * Adds two decimal values so that `0.1 + 0.2` is `0.3`. Very large magnitudes or very long fractional parts can still be unrepresentable as a number.
 */
export function addPrecise(parameters: {
    first: number;
    second: number;
}): number | undefined {
    return addDecimal({ first: parameters.first, second: parameters.second });
}
