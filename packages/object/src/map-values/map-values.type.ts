/**
 * Returns the replacement value for one entry.
 *
 * When `deep` is true, a nested plain object or array has already been mapped.
 * `object` is the plain object that owns the key.
 */
export type ValueMapperType = (
    value: unknown,
    key: string,
    object: Readonly<Record<string, unknown>>,
) => unknown;

export type MapValuesArgumentsType = {
    /**
     * The dictionary whose values are replaced.
     *
     * `null`, primitives, and arrays return `undefined`.
     */
    object: unknown;

    /** Builds the new value. */
    mapper: ValueMapperType;

    /**
     * When true, also map values of nested plain objects and of objects inside arrays.
     *
     * @defaultValue `false`
     */
    deep?: boolean;
};
