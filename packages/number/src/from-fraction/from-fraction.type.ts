/** Arguments for `fromFraction`. */
export type FromFractionArgumentsType = {
    /**
     * Signed count of parts.
     */
    numerator: number;
    /**
     * Size of one part. Zero returns `undefined`.
     */
    denominator: number;
};
