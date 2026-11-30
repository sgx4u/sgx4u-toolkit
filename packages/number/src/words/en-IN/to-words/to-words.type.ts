/** Arguments for `toWords`. */
export type ToWordsArgumentsType = {
    /**
     * The integer, or a value with at most two decimal places, to spell.
     */
    value: number | bigint;
    /**
     * Whether to spell a cardinal or an ordinal.
     *
     * @defaultValue `"cardinal"`
     */
    kind?: "cardinal" | "ordinal";
};
