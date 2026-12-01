import {
    diceCoefficient,
    jaroWinklerSimilarity,
    normalizedLevenshteinSimilarity,
} from "../utils/distance.util.js";
import { readEnum } from "../utils/assertions.util.js";
import { readOptionsCall } from "../utils/read-call.util.js";
import { splitIntoUnits } from "../utils/units.util.js";
import type { SimilarityAlgorithmType } from "../types/string-unit.type.js";
import type { GetSimilarityOptionsType } from "./get-similarity.type.js";

const similarityAlgorithms = [
    "jaro-winkler",
    "dice",
    "normalized-levenshtein",
] as const;

/**
 * Returns a similarity score from 0 to 1.
 *
 * Units are graphemes. `"jaro-winkler"` is the default. `"dice"` is the
 * Sørensen–Dice coefficient. `"normalized-levenshtein"` is
 * `1 - distance / max(length, length)`. Two empty strings score 1. A
 * non-string input returns `undefined`. The inputs are not changed.
 *
 * @throws {@link RangeError} When `algorithm` is not a known algorithm.
 * @throws {@link TypeError} When `algorithm` is present and is not a string.
 */
export function getSimilarity(
    options: GetSimilarityOptionsType,
): number | undefined {
    const resolved = readOptionsCall({
        options,
        readOptions: readSimilarityOptions,
    });
    if (resolved === undefined) return undefined;

    const first = resolved.record.first;
    const second = resolved.record.second;
    if (typeof first !== "string" || typeof second !== "string") {
        return undefined;
    }

    return scoreUnits({
        left: splitIntoUnits({ value: first, unit: "grapheme" }),
        right: splitIntoUnits({ value: second, unit: "grapheme" }),
        algorithm: resolved.options.algorithm,
    });
}

/** @returns The checked algorithm. */
function readSimilarityOptions(record: Record<string, unknown>): {
    algorithm: SimilarityAlgorithmType;
} {
    return {
        algorithm: readEnum({
            name: "algorithm",
            value: record.algorithm,
            allowed: similarityAlgorithms,
            fallback: "jaro-winkler",
            functionName: "getSimilarity",
        }),
    };
}

/** @returns The score from 0 to 1. */
function scoreUnits({
    left,
    right,
    algorithm,
}: {
    left: readonly string[];
    right: readonly string[];
    algorithm: SimilarityAlgorithmType;
}): number {
    if (algorithm === "dice") return diceCoefficient({ left, right });
    if (algorithm === "normalized-levenshtein") {
        return normalizedLevenshteinSimilarity({ left, right });
    }

    return jaroWinklerSimilarity({ left, right });
}
