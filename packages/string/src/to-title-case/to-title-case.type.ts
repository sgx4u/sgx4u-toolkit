import type { TitleCaseStyleType } from "../types/string-unit.type.js";
import type { LocaleArgumentType } from "../utils/locale.util.js";

export type ToTitleCaseOptionsType = {
    value: string;
    /** Locale for casing and for the small-word comparison. */
    locale?: LocaleArgumentType;
    /**
     * Which small-word list to use when `smallWords` is omitted.
     *
     * @defaultValue `"capitalize-every-word"`
     */
    style?: TitleCaseStyleType;
    /** Small words kept lowercase except at the ends. */
    smallWords?: readonly string[];
};
