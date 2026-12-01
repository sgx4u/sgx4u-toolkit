import type { RandomNumberSecureArgumentsType } from "./random-number-secure.type.js";
import { randomRealSecureBetween } from "../utils/random-source.util.js";

/**
 * Returns a float in the range using `crypto.getRandomValues`. `includeUpper` defaults to `false`.
 *
 * @throws {@link TypeError} When `crypto.getRandomValues` is missing.
 * @throws {@link RangeError} When a bound is not finite, `lower` is greater than `upper`, or the half-open range is empty.
 */
export function randomNumberSecure(
    randomNumberSecureArguments: RandomNumberSecureArgumentsType,
): number {
    return randomRealSecureBetween({
        lower: randomNumberSecureArguments.lower,
        upper: randomNumberSecureArguments.upper,
        includeUpper: randomNumberSecureArguments.includeUpper ?? false,
        functionName: "randomNumberSecure",
    });
}
