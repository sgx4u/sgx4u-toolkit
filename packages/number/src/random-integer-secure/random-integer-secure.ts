import { randomIntegerSecureBetween } from "../utils/random-source.util.js";

/**
 * Returns a uniform integer using `crypto.getRandomValues`.
 *
 * @throws {@link TypeError} When `crypto.getRandomValues` is missing.
 * @throws {@link RangeError} When the range is invalid.
 */
export function randomIntegerSecure(parameters: {
    lower: number;
    upper: number;
    includeUpper?: boolean;
}): number {
    return randomIntegerSecureBetween({
        lower: parameters.lower,
        upper: parameters.upper,
        includeUpper: parameters.includeUpper ?? true,
    });
}
