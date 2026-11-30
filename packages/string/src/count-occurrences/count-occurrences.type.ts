import type { LocaleArgumentType } from "../utils/locale.util.js";
export type CountOccurrencesOptionsType = {
    /** Text to scan. A non-string returns `undefined`. */
    value: string;
    /** Text to count. An empty search returns `0`. */
    search: string;
    /**
     * When true, the next search starts one character after the match.
     *
     * @defaultValue false
     */
    overlap?: boolean;
    /**
     * Compare with locale lowercasing.
     *
     * @defaultValue false
     */
    ignoreCase?: boolean;
    /**
     * Locale used when `ignoreCase` is true.
     *
     * @defaultValue the runtime locale
     */
    locale?: LocaleArgumentType;
};
