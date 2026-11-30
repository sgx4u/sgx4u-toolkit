export type IsEqualArgumentsType = {
    /** The first value. */
    first: unknown;
    /** The second value. */
    second: unknown;

    /**
     * Compare enumerable symbol keys.
     *
     * @defaultValue `false`
     */
    includeSymbols?: boolean;

    /**
     * Compare non-enumerable string keys.
     *
     * @defaultValue `false`
     */
    includeNonEnumerable?: boolean;

    /**
     * Ignored. Cycles are always compared, including when this is `"throw"`
     * or any other value.
     */
    circular?: unknown;
};
