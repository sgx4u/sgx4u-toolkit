import { nextPowerOfTwoValue } from "../utils/float-bits.util.js";

/**
 * Returns the smallest power of two that is greater than or equal to a positive finite `value`.
 */
export function getNextPowerOfTwo(value: number): number | undefined {
    return nextPowerOfTwoValue(value);
}
