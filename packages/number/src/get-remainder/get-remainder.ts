import type { GetRemainderArgumentsType } from "./get-remainder.type.js";
/**
 * Returns the JavaScript remainder. A divisor of `0` or `-0` returns `undefined`.
 */
export function getRemainder(
    getRemainderArguments: GetRemainderArgumentsType,
): number | undefined {
    const { dividend, divisor } = getRemainderArguments;
    if (
        !Number.isFinite(dividend) ||
        !Number.isFinite(divisor) ||
        divisor === 0
    ) {
        return undefined;
    }

    return dividend % divisor;
}
