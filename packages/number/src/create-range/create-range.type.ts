/** Arguments for `createRange`. */
export type CreateRangeArgumentsType = {
    /**
     * First value of the half-open sequence.
     *
     * @defaultValue `0`
     */
    start?: number;
    /**
     * End of the half-open sequence. Not included.
     */
    end: number;
    /**
     * Distance between successive values.
     *
     * @defaultValue `1`
     */
    step?: number;
};
