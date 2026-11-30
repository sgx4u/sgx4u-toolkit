import type { LocaleArgumentType } from "../utils/locale.util.js";
export type SplitSentencesOptionsType = {
    /** Text to split. A bare string is also accepted. */
    value: string;
    /**
     * Locale passed to `Intl.Segmenter`.
     *
     * @defaultValue the runtime locale
     */
    locale?: LocaleArgumentType;
};
