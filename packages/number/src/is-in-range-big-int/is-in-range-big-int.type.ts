/** Arguments for `isInRangeBigInt`. */
export type IsInRangeBigIntArgumentsType = {
    /**
     * The bigint to test.
     */
    value: bigint;
    /**
     * Start of the range. Included unless `includeStart` is false.
     */
    start: bigint;
    /**
     * End of the range. Excluded unless `includeEnd` is true.
     */
    end: bigint;
    /**
     * Whether `start` itself is inside the range.
     *
     * @defaultValue `true`
     */
    includeStart?: boolean;
    /**
     * Whether `end` itself is inside the range.
     *
     * @defaultValue `false`
     */
    includeEnd?: boolean;
};
