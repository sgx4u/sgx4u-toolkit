import type { LocaleArgumentType } from "../utils/locale.util.js";

export type SplitWordsOptionsType = {
    value: string;
    /** Locale used for grapheme boundaries. */
    locale?: LocaleArgumentType;
    /**
     * Merge a letter with a neighboring digit.
     *
     * @defaultValue false
     */
    mergeAmbiguousCharacters?: boolean;
};
