import type { LocaleArgumentType } from "../utils/locale.util.js";

export type ToSentenceCaseOptionsType = {
    /** The text this function reads. */
    value: string;
    /**
     * Locale passed to casing.
     *
     * @defaultValue The runtime locale, read on each call.
     */
    locale?: LocaleArgumentType;
};
