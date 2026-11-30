import type { LocaleArgumentType } from "../utils/locale.util.js";
export type IncludesAnyOptionsType = {
    /** Text to test. A non-string returns `false`. */
    value: string;
    /**
     * Strings to try. An empty list returns `false`. A non-string entry throws `TypeError`.
     */
    searches: readonly string[];
    /**
     * Passed through to each search.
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
