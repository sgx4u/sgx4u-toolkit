import { isPowerOfTwoValue } from "../utils/float-bits.util.js";

/** Reports whether `value` is an integer power of two and at least 1. */
export function isPowerOfTwo(value: unknown): boolean {
    return isPowerOfTwoValue(value);
}
