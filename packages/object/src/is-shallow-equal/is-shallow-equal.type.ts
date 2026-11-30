export type IsShallowEqualArgumentsType = {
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
};
