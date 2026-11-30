/** Arguments for `randomInteger`. */
export type RandomIntegerArgumentsType = {
    /**
     * Inclusive lower bound. Must be an integer.
     */
    lower: number;
    /**
     * Upper bound. Included when `includeUpper` is true.
     */
    upper: number;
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
