export type IsShallowEqualParamsType = {
    first: unknown;
    second: unknown;

    /**
     * Compare enumerable symbol keys.
     *
     * @defaultValue `false`
     */
    includeSymbols?: boolean;
};
