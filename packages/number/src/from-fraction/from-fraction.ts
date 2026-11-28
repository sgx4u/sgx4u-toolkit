import { divideDecimal } from "../utils/decimal-arithmetic.util.js";

/**
 * Divides a numerator by a denominator. A denominator of zero returns `undefined`.
 */
export function fromFraction(parameters: {
    numerator: number;
    denominator: number;
}): number | undefined {
    if (
        !Number.isFinite(parameters.numerator) ||
        !Number.isFinite(parameters.denominator) ||
        parameters.denominator === 0
    ) {
        return undefined;
    }

    return divideDecimal({
        first: parameters.numerator,
        second: parameters.denominator,
    });
}
