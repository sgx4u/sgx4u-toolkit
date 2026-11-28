import type { LocaleArgumentType } from "../utils/locale.util.js";

export type ToUpperCaseOptionsType = {
    value: string;
    /**
     * Locale passed to casing.
     *
     * @defaultValue the runtime locale
     */
    locale?: LocaleArgumentType;
};
