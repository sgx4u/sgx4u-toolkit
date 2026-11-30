import {
    createMulberry32,
    randomIntegerBetween,
    randomRealBetween,
} from "../utils/random-source.util.js";
import type {
    CreateSeededRandomArgumentsType,
    SeededRandomType,
} from "./create-seeded-random.type.js";

/**
 * Returns a deterministic generator for a numeric or string seed. The same seed produces the same sequence. Not for secrets.
 *
 * @throws {@link RangeError} When `seed` is not a finite number or a string, or a later range is invalid.
 */
export function createSeededRandom(
    createSeededRandomArguments: CreateSeededRandomArgumentsType,
): SeededRandomType {
    const random = createMulberry32(createSeededRandomArguments.seed);
    return {
        random,
        randomInteger: (range) =>
            randomIntegerBetween({
                lower: range.lower,
                upper: range.upper,
                includeUpper: range.includeUpper ?? true,
                random,
            }),
        randomNumber: (range) =>
            randomRealBetween({
                lower: range.lower,
                upper: range.upper,
                includeUpper: range.includeUpper ?? false,
                random,
            }),
    };
}
