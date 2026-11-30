import type { StringUnitType } from "../types/string-unit.type.js";
import type { LocaleArgumentType } from "../utils/locale.util.js";
export type EndsWithOptionsType = {
    /** Text to test. A non-string returns `false`. */
    value: string;
    /** Text to find at the end index. An empty search matches. */
    search: string;
    /**
     * End index in `unit`, like `String.prototype.endsWith`. A negative position is clamped to 0.
     *
     * @defaultValue the length
     */
    position?: number;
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
