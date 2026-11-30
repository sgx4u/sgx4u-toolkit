import type { LocaleArgumentType } from "../utils/locale.util.js";
export type CountWordsOptionsType = {
    /**
     * Text to count. A bare string is also accepted. An empty string returns `0`.
     */
    value: string;
    /**
     * Locale used for the same word split as `splitIntoWords`.
     *
     * @defaultValue the runtime locale
     */
    locale?: LocaleArgumentType;
};
