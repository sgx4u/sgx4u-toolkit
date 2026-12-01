import type { CreateUniqueRandomIntegerArgumentsType } from "./create-unique-random-integer.type.js";
import { createUniqueIntegerSource } from "../utils/random-source.util.js";

/**
 * Returns a function that yields each integer in the range once, then starts again. Not cryptographically secure.
 *
 * @throws {@link RangeError} When the bounds are not integers, the range is empty, the span is not a safe integer or is longer than 1000000, or `random` returns a value outside `[0, 1)`.
 *
 * @example
 * const next = createUniqueRandomInteger({ lower: 1, upper: 2, random: () => 0 });
 */
export function createUniqueRandomInteger(
    createUniqueRandomIntegerArguments: CreateUniqueRandomIntegerArgumentsType,
): () => number {
    return createUniqueIntegerSource({
        lower: createUniqueRandomIntegerArguments.lower,
        upper: createUniqueRandomIntegerArguments.upper,
        includeUpper: createUniqueRandomIntegerArguments.includeUpper ?? true,
        random: createUniqueRandomIntegerArguments.random ?? Math.random,
        functionName: "createUniqueRandomInteger",
    });
}
