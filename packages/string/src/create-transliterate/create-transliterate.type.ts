import type { SlugifyTransliteratedOptionsType } from "../slugify-transliterated/slugify-transliterated.type.js";
import type { TransliterateOptionsType } from "../transliterate-text/transliterate.type.js";

/** Transliteration and slug functions that share one {@link StringConfigType}. */
export type TransliterateToolkitType = {
    /**
     * Maps text to Latin letters with the bound locale.
     *
     * @returns The mapped text, or `undefined` when `value` is not a string.
     */
    transliterate(value: string): string | undefined;
    /**
     * @param options - `value` and an optional `locale` that overrides the bound one.
     * @returns The mapped text, or `undefined` when `value` is not a string.
     */
    transliterate(options: TransliterateOptionsType): string | undefined;
    /**
     * Builds a slug with the bound locale, separator, and lowercase flag.
     *
     * @returns The slug, or `undefined` when `value` is not a string.
     */
    slugifyTransliterated(value: string): string | undefined;
    /**
     * @param options - `value` plus overrides for locale, separator, and lowercase.
     * @returns The slug, or `undefined` when `value` is not a string.
     */
    slugifyTransliterated(
        options: SlugifyTransliteratedOptionsType,
    ): string | undefined;
};

export type { StringConfigType } from "../types/string-config.type.js";
