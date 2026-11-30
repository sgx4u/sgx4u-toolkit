import type { LocaleArgumentType } from "../utils/locale.util.js";
export type FormatListOptionsType = {
    /**
     * Strings to format. An empty array returns `""`. A non-string element throws `TypeError`.
     */
    values: readonly string[];
    /**
     * Locale passed to `Intl.ListFormat`.
     *
     * @defaultValue the runtime locale
     */
    locale?: LocaleArgumentType;
    /**
     * `"conjunction"`, `"disjunction"`, or `"unit"`.
     *
     * @defaultValue `"conjunction"`
     */
    type?: "conjunction" | "disjunction" | "unit";
    /**
     * `"long"`, `"short"`, or `"narrow"`.
     *
     * @defaultValue `"long"`
     */
    style?: "long" | "short" | "narrow";
};
