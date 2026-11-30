import type { LocaleArgumentType } from "../utils/locale.util.js";

export type TransliterateOptionsType = {
    /** The text to map to Latin letters. */
    value: string;
    /**
     * Locale that selects extra orthography. A German tag (`de`) maps `ä`, `ö`, `ü`, and `ß` to `ae`, `oe`, `ue`, and `ss`.
     *
     * @defaultValue The runtime locale, read on each call.
     */
    locale?: LocaleArgumentType;
};
