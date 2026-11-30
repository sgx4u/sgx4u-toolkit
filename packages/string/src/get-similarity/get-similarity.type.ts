import type { SimilarityAlgorithmType } from "../types/string-unit.type.js";

/** Scores are from 0 to 1 and use graphemes. */
export type GetSimilarityOptionsType = {
    /** The first string. */
    first: string;
    /** The second string. */
    second: string;
    /**
     * Which score to return.
     *
     * `"normalized-levenshtein"` is `1 - distance / max(length, length)`.
     * Two empty strings score 1 for every algorithm.
     *
     * @defaultValue `"jaro-winkler"`
     */
    algorithm?: SimilarityAlgorithmType;
};
