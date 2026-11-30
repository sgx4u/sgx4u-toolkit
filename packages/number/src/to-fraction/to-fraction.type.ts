/**
 * A ratio of two finite numbers.
 *
 * `denominator` is not zero for a fraction returned by this package.
 */
export type FractionType = {
    /** Signed count of parts. */
    numerator: number;
    /** Size of one part. Never zero on a returned fraction. */
    denominator: number;
};

/** Arguments for `toFraction`. */
export type ToFractionArgumentsType = {
    /**
     * The finite number to approximate.
     */
    value: number;
    /**
     * Largest allowed denominator.
     *
     * @defaultValue `10000`
     */
    maximumDenominator?: number;
};
