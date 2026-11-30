/** Which phonetic code {@link soundsAlike} compares. */
export type SoundsAlikeAlgorithmType =
    "soundex" | "metaphone" | "double-metaphone";

export type SoundsAlikeOptionsType = {
    /** The first string. */
    first: string;
    /** The second string. */
    second: string;
    /**
     * Which code to compare.
     *
     * `"double-metaphone"` matches when any of the four codes are equal.
     *
     * @defaultValue `"double-metaphone"`
     */
    algorithm?: SoundsAlikeAlgorithmType;
};
