import type { LocaleArgumentType } from "../utils/locale.util.js";

export type SlugifyTransliteratedOptionsType = {
    value: string;
    /**
     * Locale passed to transliteration and to lowercase. A German tag
     * maps umlauts to two-letter spellings before the slug is built.
     */
    locale?: LocaleArgumentType;
    /**
     * Text inserted between letter and digit runs.
     *
     * @defaultValue `"-"`
     */
    separator?: string;
    /**
     * When `true`, the slug is lowercased after transliteration.
     *
     * @defaultValue true
     */
    lowerCase?: boolean;
};
