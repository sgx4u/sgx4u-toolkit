import type { LocaleArgumentType } from "../utils/locale.util.js";

export type ToCapitalCaseOptionsType = {
    value: string;
    /** Locale passed to casing. */
    locale?: LocaleArgumentType;
};
