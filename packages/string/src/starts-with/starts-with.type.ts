import type { StringUnitType } from "../types/string-unit.type.js";
import type { LocaleArgumentType } from "../utils/locale.util.js";
export type StartsWithOptionsType = {
    /** Text to test. A non-string returns `false`. */
    value: string;
    /** Text to find at `position`. An empty search matches. */
    search: string;
    /**
     * Start index in `unit`. A negative position is clamped to 0.
     *
     * @defaultValue 0
     */
    position?: number;
    /**
     * `"grapheme"`, `"codePoint"`, or `"codeUnit"`.
     *
     * @defaultValue `"grapheme"`
     */
    unit?: StringUnitType;
    /**
     * Ignore case and keep accents, using sensitivity `"accent"`.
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
