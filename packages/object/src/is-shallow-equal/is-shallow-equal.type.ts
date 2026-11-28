export type IsShallowEqualArgumentsType = {
    first: unknown;
    second: unknown;

    /**
     * Compare enumerable symbol keys.
     *
     * @defaultValue `false`
     */
    includeSymbols?: boolean;
};
