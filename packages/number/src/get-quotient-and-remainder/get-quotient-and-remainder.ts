import type { QuotientAndRemainderType } from "../types/quotient-and-remainder.type.js";

/**
 * Returns toward-zero quotient and the JavaScript remainder. A divisor of zero returns `undefined`.
 */
export function getQuotientAndRemainder(parameters: {
    dividend: number;
    divisor: number;
}): QuotientAndRemainderType | undefined {
    const { dividend, divisor } = parameters;
    if (
        !Number.isFinite(dividend) ||
        !Number.isFinite(divisor) ||
        divisor === 0
    ) {
        return undefined;
    }

    return {
        quotient: Math.trunc(dividend / divisor),
        remainder: dividend % divisor,
    };
}
