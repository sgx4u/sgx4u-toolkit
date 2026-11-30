import type {
    QuotientAndRemainderType,
    GetQuotientAndRemainderArgumentsType,
} from "./get-quotient-and-remainder.type.js";

/**
 * Returns toward-zero quotient and the JavaScript remainder. A divisor of zero returns `undefined`.
 */
export function getQuotientAndRemainder(
    getQuotientAndRemainderArguments: GetQuotientAndRemainderArgumentsType,
): QuotientAndRemainderType | undefined {
    const { dividend, divisor } = getQuotientAndRemainderArguments;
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
