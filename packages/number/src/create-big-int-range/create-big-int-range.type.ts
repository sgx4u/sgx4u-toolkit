/** Arguments for `createBigIntRange`. */
export type CreateBigIntRangeArgumentsType = {
    /**
     * First value of the half-open sequence.
     */
    start: bigint;
    /**
     * End of the half-open sequence. Not included.
     */
    end: bigint;
    /**
     * Distance between successive values.
     *
     * @defaultValue `1n`
     */
    step?: bigint;
};
