/**
 * The score is from 0 to 1. Comparison uses graphemes.
 */
export type GetJaroWinklerSimilarityOptionsType = {
    /** The first string. */
    first: string;
    /** The second string. */
    second: string;
};
