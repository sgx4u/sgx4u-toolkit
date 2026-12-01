import type { RandomBigIntArgumentsType } from "./random-big-int.type.js";
import { randomBigIntBetween } from "../utils/random-source.util.js";

/**
 * Returns a bigint in the range. `includeUpper` defaults to `true`. Not cryptographically secure.
 *
 * @throws {@link RangeError} When `lower` is greater than the included end, or `random` is outside `[0, 1)`.
 *
 * @example
 * randomBigInt({ lower: 1n, upper: 3n, random: () => 0 });
 */
export function randomBigInt(
    randomBigIntArguments: RandomBigIntArgumentsType,
): bigint {
    return randomBigIntBetween({
        lower: randomBigIntArguments.lower,
        upper: randomBigIntArguments.upper,
        includeUpper: randomBigIntArguments.includeUpper ?? true,
        random: randomBigIntArguments.random ?? Math.random,
        functionName: "randomBigInt",
    });
}
