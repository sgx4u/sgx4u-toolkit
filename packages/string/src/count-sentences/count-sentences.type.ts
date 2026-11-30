import type { LocaleArgumentType } from "../utils/locale.util.js";

/** Options for `countSentences`. The split matches `splitSentences`. */
export type CountSentencesOptionsType = {
    /** The text to split into sentences. */
    value: string;
    /**
     * Locale passed to `Intl.Segmenter`.
     *
     * @defaultValue The runtime locale, read on each call.
     */
    locale?: LocaleArgumentType;
};
