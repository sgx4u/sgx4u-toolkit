import type { RandomIntegerSecureArgumentsType } from "./random-integer-secure.type.js";
import { randomIntegerSecureBetween } from "../utils/random-source.util.js";

/**
 * Returns a uniform integer using `crypto.getRandomValues`.
 *
 * @throws {@link TypeError} When `crypto.getRandomValues` is missing.
 * @throws {@link RangeError} When the range is invalid.
 */
export function randomIntegerSecure(
    randomIntegerSecureArguments: RandomIntegerSecureArgumentsType,
): number {
    return randomIntegerSecureBetween({
        lower: randomIntegerSecureArguments.lower,
        upper: randomIntegerSecureArguments.upper,
        includeUpper: randomIntegerSecureArguments.includeUpper ?? true,
    });
}
