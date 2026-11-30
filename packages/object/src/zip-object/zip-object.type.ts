/**
 * An object built by pairing keys with values.
 *
 * Number keys are stored as strings. Symbol keys stay symbols.
 */
export type ZippedObjectType = {
    [key: string]: unknown;
    [key: symbol]: unknown;
};

export type ZipObjectArgumentsType = {
    /**
     * Property names, paired by index.
     *
     * A non-array makes `zipObject` return `undefined`. An entry that is
     * not a string, number, or symbol is skipped.
     */
    keys: readonly unknown[];

    /**
     * Values paired with `keys`.
     *
     * Extra values are ignored. A value that is not an array sets every key
     * to `undefined`.
     *
     * @defaultValue omitted. Every key is set to `undefined`.
     */
    values?: readonly unknown[];
};
