import type { GetModuloArgumentsType } from "./get-modulo.type.js";
/**
 * Returns a non-negative remainder for a non-zero divisor. A divisor of zero returns `undefined`.
 *
 * @example
 * getModulo({ dividend: -5, divisor: 2 });
 */
export function getModulo(
    getModuloArguments: GetModuloArgumentsType,
): number | undefined {
    const { dividend, divisor } = getModuloArguments;
    if (
        !Number.isFinite(dividend) ||
        !Number.isFinite(divisor) ||
        divisor === 0
    ) {
        return undefined;
    }

    const remainder = dividend % divisor;
    if (remainder === 0) return 0;

    return remainder < 0 ? remainder + Math.abs(divisor) : remainder;
}
