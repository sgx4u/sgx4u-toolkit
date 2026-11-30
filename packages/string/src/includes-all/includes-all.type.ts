import type { LocaleArgumentType } from "../utils/locale.util.js";
export type IncludesAllOptionsType = {
    /** Text to test. A non-string returns `false`. */
    value: string;
    /**
     * Strings that must all occur. An empty list returns `true`. A non-string entry throws `TypeError`.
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
