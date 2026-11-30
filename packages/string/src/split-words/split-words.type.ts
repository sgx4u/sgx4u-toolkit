import type { LocaleArgumentType } from "../utils/locale.util.js";

export type SplitWordsOptionsType = {
    /** The text this function reads. */
    value: string;
    /**
     * Locale used for grapheme boundaries.
     *
     * @defaultValue The runtime locale, read on each call.
     */
    locale?: LocaleArgumentType;
    /**
     * Merge a letter with a neighboring digit.
     *
     * @defaultValue false
     */
    mergeAmbiguousCharacters?: boolean;
};
