export type HasOwnKeyArgumentsType = {
    /** The value to inspect. `null` and primitives return `false`. */
    object: unknown;
    /** The own property name to look up. */
    key: PropertyKey;
};
