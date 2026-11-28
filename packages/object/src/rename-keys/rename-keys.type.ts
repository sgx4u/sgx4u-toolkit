/**
 * Old key names mapped to the names that replace them.
 *
 * A value that is not a string, number, or symbol is ignored, and the
 * original key is kept.
 */
export type RenameMappingType = Readonly<Record<string, PropertyKey>>;

export type RenameKeysArgumentsType = {
    /**
     * The dictionary to rename.
     *
     * `null`, primitives, and arrays return `undefined`. A plain object that
     * contains arrays of objects is valid.
     */
    object: unknown;

    /** Keys to rename. Keys that are absent keep their names. */
    mapping: RenameMappingType;

    /**
     * When true, also rename nested plain objects and objects inside arrays.
     *
     * @defaultValue `false`
     */
    deep?: boolean;
};
