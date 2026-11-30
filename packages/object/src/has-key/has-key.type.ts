export type HasKeyArgumentsType = {
    /** The value to inspect. `null` and primitives return `false`. */
    object: unknown;
    /** The property name to look up. */
    key: PropertyKey;
    /**
     * When true, inherited properties count.
     *
     * @defaultValue `false`
     */
    inherited?: boolean;
};
