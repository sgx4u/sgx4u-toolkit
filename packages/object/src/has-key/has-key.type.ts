export type HasKeyArgumentsType = {
    /** The value to inspect. `null` and primitives return `false`. */
    object: unknown;
    key: PropertyKey;
    /**
     * When true, inherited properties count.
     *
     * @defaultValue `false`
     */
    inherited?: boolean;
};
