/** Which side of a boolean vocabulary to read. */
export type BooleanWordCategoryType = "truthy" | "falsy" | "all";

/** Yes words and no words, already copied for the caller. */
export type BooleanWordsType = {
    /** Words that mean yes, copied for the caller. */
    truthy: string[];
    /** Words that mean no, copied for the caller. */
    falsy: string[];
};

/** `getBooleanWords` argument. Every field is optional. */
export type GetBooleanWordsInputType = {
    /**
     * BCP 47 tag. The language subtag selects yes/no words to append.
     *
     * @defaultValue "en"
     */
    locale?: string;

    /**
     * Which side to fill. The other side is an empty array.
     *
     * @defaultValue "all"
     */
    category?: BooleanWordCategoryType;
};
