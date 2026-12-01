import type { RandomNumberArgumentsType } from "./random-number.type.js";
import { randomRealBetween } from "../utils/random-source.util.js";

/**
 * Returns a float in the range. `includeUpper` defaults to `false`. Not cryptographically secure.
 *
 * @throws {@link RangeError} When a bound is not finite, `lower` is greater than `upper`, the half-open range is empty, or `random` is outside `[0, 1)`.
 *
 * @example
 * randomNumber({ lower: 0, upper: 1, random: () => 0.5 });
 */
export function randomNumber(
    randomNumberArguments: RandomNumberArgumentsType,
): number {
    return randomRealBetween({
        lower: randomNumberArguments.lower,
        upper: randomNumberArguments.upper,
        includeUpper: randomNumberArguments.includeUpper ?? false,
        random: randomNumberArguments.random ?? Math.random,
        functionName: "randomNumber",
    });
}
