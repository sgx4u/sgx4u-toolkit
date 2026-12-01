import type { RandomIntegerArgumentsType } from "./random-integer.type.js";
import { randomIntegerBetween } from "../utils/random-source.util.js";

/**
 * Returns an integer in the range. `includeUpper` defaults to `true`. Not cryptographically secure. Pass `random` to supply a float in `[0, 1)`. A span wider than 2^52 may read `random` more than once so every integer in the span can appear.
 *
 * @throws {@link RangeError} When the bounds are not integers, the range is empty, the span is not a safe integer, or `random` returns a value outside `[0, 1)`.
 *
 * @example
 * randomInteger({ lower: 1, upper: 6, random: () => 0 });
 */
export function randomInteger(
    randomIntegerArguments: RandomIntegerArgumentsType,
): number {
    return randomIntegerBetween({
        lower: randomIntegerArguments.lower,
        upper: randomIntegerArguments.upper,
        includeUpper: randomIntegerArguments.includeUpper ?? true,
        random: randomIntegerArguments.random ?? Math.random,
        functionName: "randomInteger",
    });
}
