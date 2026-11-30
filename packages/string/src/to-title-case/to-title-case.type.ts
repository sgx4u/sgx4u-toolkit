import type { TitleCaseStyleType } from "../types/string-unit.type.js";
import type { LocaleArgumentType } from "../utils/locale.util.js";

export type ToTitleCaseOptionsType = {
    /** The text this function reads. */
    value: string;
    /**
     * Locale for casing and for the small-word comparison.
     *
     * @defaultValue The runtime locale, read on each call.
     */
    locale?: LocaleArgumentType;
    /**
     * Which small-word list to use when `smallWords` is omitted.
     *
     * @defaultValue `"capitalize-every-word"`
     */
    style?: TitleCaseStyleType;
    /**
     * Small words kept lowercase except at the ends.
     *
     * @defaultValue The small-word list for `style`.
     */
    smallWords?: readonly string[];
};
