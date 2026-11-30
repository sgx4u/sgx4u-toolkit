import type { LocaleArgumentType } from "../utils/locale.util.js";

export type ToLowerCaseOptionsType = {
    /** The text this function reads. */
    value: string;
    /**
     * Locale passed to casing.
     *
     * @defaultValue the runtime locale
     */
    locale?: LocaleArgumentType;
};
