/** Arguments for `getStandardDeviation`. */
export type GetStandardDeviationArgumentsType = {
    /**
     * The numbers to combine. The list is not mutated.
     */
    values: readonly number[];
    /**
     * Whether to divide by `n - 1` instead of `n`.
     *
     * @defaultValue `true`
     */
    sample?: boolean;
};
