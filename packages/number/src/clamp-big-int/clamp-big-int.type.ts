/** Arguments for `clampBigInt`. */
export type ClampBigIntArgumentsType = {
    /**
     * The bigint to clamp.
     */
    value: bigint;
    /**
     * Inclusive lower bound.
     */
    lower: bigint;
    /**
     * Inclusive upper bound.
     */
    upper: bigint;
};
