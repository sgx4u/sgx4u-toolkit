import type { FractionType } from "../types/fraction.type.js";
import { approximateFraction } from "../utils/fraction.util.js";

/**
 * Approximates `value` with a continued fraction whose denominator is at most `maximumDenominator`.
 */
export function toFraction(parameters: {
    value: number;
    maximumDenominator?: number;
}): FractionType | undefined {
    return approximateFraction({
        value: parameters.value,
        maximumDenominator: parameters.maximumDenominator ?? 10000,
    });
}
