import type { LocaleArgumentType } from "../utils/locale.util.js";
export type IncludesOptionsType = {
    /** Text to test. A non-string returns `false`. */
    value: string;
    /** Literal substring to find. */
    search: string;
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
    locale?: LocaleArgumentType | undefined;
};
