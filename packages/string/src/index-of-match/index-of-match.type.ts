import type { StringUnitType } from "../types/string-unit.type.js";
import type { LocaleArgumentType } from "../utils/locale.util.js";
/** Options for `indexOfMatch` and `lastIndexOfMatch`. */
export type IndexOfMatchOptionsType = {
    /** Text to search. A non-string returns `undefined`, not `-1`. */
    value: string;
    /** Text to find. An empty search matches at `fromIndex`. */
    search: string;
    /**
     * Start index in `unit`. A negative index is clamped to 0.
     *
     * @defaultValue 0
     */
    fromIndex?: number;
    /**
     * `"grapheme"`, `"codePoint"`, or `"codeUnit"`.
     *
     * @defaultValue `"grapheme"`
     */
    unit?: StringUnitType;
    /**
     * Ignore case and keep accents.
     *
     * @defaultValue false
     */
    ignoreCase?: boolean;
    /**
     * Locale for the collator and grapheme boundaries.
     *
     * @defaultValue the runtime locale
     */
    locale?: LocaleArgumentType;
};
