import type { LocaleArgumentType } from "../utils/locale.util.js";

export type UncapitalizeOptionsType = {
    value: string;
    /** Locale passed to casing. */
    locale?: LocaleArgumentType;
};
