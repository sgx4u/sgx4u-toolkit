/**
 * Public entry for `@sgx4u/string/transliterate`.
 *
 * Re-exports only. The root entry does not import this module.
 */
export { transliterate } from "./transliterate-text/transliterate.js";
export type { TransliterateOptionsType } from "./transliterate-text/transliterate.type.js";
export { createTransliterate } from "./create-transliterate/create-transliterate.js";
export type { TransliterateToolkitType } from "./create-transliterate/create-transliterate.type.js";
export type { LocaleArgumentType } from "./utils/locale.util.js";
export { slugifyTransliterated } from "./slugify-transliterated/slugify-transliterated.js";
export type { SlugifyTransliteratedOptionsType } from "./slugify-transliterated/slugify-transliterated.type.js";
