import type { LocaleArgumentType } from "../utils/locale.util.js";

/** The `Intl.PluralRules` type selected by {@link getPluralCategory}. */
export type PluralCategoryType = "cardinal" | "ordinal";

/**
 * A count that is not a finite number returns `undefined`. It does not
 * throw. An omitted locale uses the runtime locale, not a fixed English
 * default.
 */
export type GetPluralCategoryOptionsType = {
    /** How many units to use. */
    count: number;
    /**
     * Locale passed to `Intl.PluralRules`. When omitted, the runtime locale is used.
     *
     * @defaultValue The runtime locale, read on each call.
     */
    locale?: LocaleArgumentType;
    /**
     * Cardinal categories answer "how many". Ordinal categories answer
     * "which position".
     *
     * @defaultValue `"cardinal"`
     */
    type?: PluralCategoryType;
};
