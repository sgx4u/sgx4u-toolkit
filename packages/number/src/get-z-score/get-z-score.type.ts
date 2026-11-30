/** Arguments for `getZScore`. */
export type GetZScoreArgumentsType = {
    /**
     * The observation to score.
     */
    value: number;
    /**
     * The sample used to compute the mean and deviation.
     *
     * @defaultValue Omitted. Pass `values`, or pass `mean` and `standardDeviation`.
     */
    values?: readonly number[];
    /**
     * Center used when `values` is omitted.
     *
     * @defaultValue Omitted. Required when `values` is omitted.
     */
    mean?: number;
    /**
     * Spread used when `values` is omitted. Zero returns `undefined`.
     *
     * @defaultValue Omitted. Required when `values` is omitted.
     */
    standardDeviation?: number;
    /**
     * Whether to divide by `n - 1` instead of `n`.
     *
     * @defaultValue `true`
     */
    sample?: boolean;
};
