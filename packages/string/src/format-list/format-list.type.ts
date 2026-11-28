import type { LocaleArgumentType } from "../utils/locale.util.js";
export type FormatListOptionsType = {
    values: readonly string[];
    /** Locale passed to `Intl.ListFormat`. */
    locale?: LocaleArgumentType;
    /** @defaultValue `"conjunction"` */
    type?: "conjunction" | "disjunction" | "unit";
    /** @defaultValue `"long"` */
    style?: "long" | "short" | "narrow";
};
