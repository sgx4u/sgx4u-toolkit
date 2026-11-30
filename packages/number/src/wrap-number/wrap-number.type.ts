/** Arguments for `wrapNumber`. */
export type WrapNumberArgumentsType = {
    /**
     * The number to map into the half-open interval.
     */
    value: number;
    /**
     * Start of the half-open interval. Included.
     */
    lower: number;
    /**
     * End of the half-open interval. Excluded.
     */
    upper: number;
};
