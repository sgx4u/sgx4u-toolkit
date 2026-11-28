import type { SimilarityAlgorithmType } from "../types/string-unit.type.js";

/**
 * Results are best first. An earlier candidate wins a tie.
 */
export type FindClosestMatchesOptionsType = {
    /** The text to compare with each candidate. */
    value: string;
    /** Candidates in the order they should break ties. */
    candidates: readonly string[];
    /**
     * The score used to rank candidates.
     *
     * @defaultValue `"jaro-winkler"`
     */
    algorithm?: SimilarityAlgorithmType;
    /**
     * Scores strictly below this number are skipped.
     *
     * @defaultValue 0
     */
    minimumScore?: number;
    /**
     * How many matches to return.
     *
     * `0` returns an empty array. A negative number is rejected.
     *
     * @defaultValue 5
     */
    limit?: number;
};
