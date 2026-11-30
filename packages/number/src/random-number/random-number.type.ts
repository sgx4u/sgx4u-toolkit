/** Arguments for `randomNumber`. */
export type RandomNumberArgumentsType = {
    /**
     * Inclusive lower bound.
     */
    lower: number;
    /**
     * Upper bound. Excluded unless `includeUpper` is true.
     */
    upper: number;
    /**
     * Whether `upper` is a possible result.
     *
     * @defaultValue `false`
     */
    includeUpper?: boolean;
    /**
     * Source of a float in `[0, 1)`.
     *
     * @defaultValue `Math.random`
     */
    random?: () => number;
};
