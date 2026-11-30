/** Arguments for `areAlmostEqual`. */
export type AreAlmostEqualArgumentsType = {
    /**
     * The first finite number.
     */
    first: number;
    /**
     * The second finite number.
     */
    second: number;
    /**
     * Absolute difference that still counts as equal.
     *
     * @defaultValue `0`
     */
    absoluteTolerance?: number;
    /**
     * Relative difference that still counts as equal, scaled by the larger magnitude.
     *
     * @defaultValue `Number.EPSILON * 8`
     */
    relativeTolerance?: number;
};
