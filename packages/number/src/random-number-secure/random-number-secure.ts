import type { RandomNumberSecureArgumentsType } from "./random-number-secure.type.js";
import { randomRealSecureBetween } from "../utils/random-source.util.js";

/**
 * Returns a float in the range using `crypto.getRandomValues`. `includeUpper` defaults to `false`.
 *
 * @throws {@link TypeError} When `crypto.getRandomValues` is missing.
 * @throws {@link RangeError} When the range is invalid.
 */
export function randomNumberSecure(
    randomNumberSecureArguments: RandomNumberSecureArgumentsType,
): number {
    return randomRealSecureBetween({
        lower: randomNumberSecureArguments.lower,
        upper: randomNumberSecureArguments.upper,
        includeUpper: randomNumberSecureArguments.includeUpper ?? false,
    });
}
