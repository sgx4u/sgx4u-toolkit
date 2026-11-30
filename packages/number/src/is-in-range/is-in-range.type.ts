/** Arguments for `isInRange`. */
export type IsInRangeArgumentsType = {
    /**
     * The number to test.
     */
    value: number;
    /**
     * Start of the range. Included unless `includeStart` is false.
     */
    start: number;
    /**
     * End of the range. Excluded unless `includeEnd` is true.
     */
    end: number;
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
