import { randomRealSecureBetween } from "../utils/random-source.util.js";

/**
 * Returns a float in the range using `crypto.getRandomValues`. `includeUpper` defaults to `false`.
 *
 * @throws {@link Error} When `crypto.getRandomValues` is missing.
 * @throws {@link RangeError} When the range is invalid.
 */
export function randomNumberSecure(parameters: {
    lower: number;
    upper: number;
    includeUpper?: boolean;
}): number {
    return randomRealSecureBetween({
        lower: parameters.lower,
        upper: parameters.upper,
        includeUpper: parameters.includeUpper ?? false,
    });
}
