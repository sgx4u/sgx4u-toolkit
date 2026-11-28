import type { LocaleArgumentType } from "../utils/locale.util.js";

export type CapitalizeOptionsType = {
    value: string;
    /** Locale passed to casing. */
    locale?: LocaleArgumentType;
    /**
     * Lowercase everything after the first grapheme.
     *
     * @defaultValue true
     */
    restToLowerCase?: boolean;
};
