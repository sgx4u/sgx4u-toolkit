import type { LocaleArgumentType } from "../utils/locale.util.js";
export type EqualsIgnoreCaseOptionsType = {
    /** Left-hand string. A non-string returns `false`. */
    first: string;
    /** Right-hand string. A non-string returns `false`. */
    second: string;
    /**
     * Locale for a collator with sensitivity `"accent"`. Case is ignored. Accents still matter.
     *
     * @defaultValue the runtime locale
     */
    locale?: LocaleArgumentType;
};
