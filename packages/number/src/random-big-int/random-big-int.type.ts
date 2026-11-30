/** Arguments for `randomBigInt`. */
export type RandomBigIntArgumentsType = {
    /**
     * Inclusive lower bound.
     */
    lower: bigint;
    /**
     * Upper bound. Included when `includeUpper` is true.
     */
    upper: bigint;
    /**
     * Whether `upper` is a possible result.
     *
     * @defaultValue `true`
     */
    includeUpper?: boolean;
    /**
     * Source of a float in `[0, 1)`.
     *
     * @defaultValue `Math.random`
     */
    random?: () => number;
};
