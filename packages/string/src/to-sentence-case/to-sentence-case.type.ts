import type { LocaleArgumentType } from "../utils/locale.util.js";

export type ToSentenceCaseOptionsType = {
    value: string;
    /** Locale passed to casing. */
    locale?: LocaleArgumentType;
};
