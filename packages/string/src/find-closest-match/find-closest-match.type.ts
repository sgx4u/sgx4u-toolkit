import type { SimilarityAlgorithmType } from "../types/string-unit.type.js";

/**
 * The highest score wins. An earlier candidate wins a tie.
 */
export type FindClosestMatchOptionsType = {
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
     * A score equal to `minimumScore` is still eligible. `0` keeps every
     * finite score.
     *
     * @defaultValue 0
     */
    minimumScore?: number;
};
