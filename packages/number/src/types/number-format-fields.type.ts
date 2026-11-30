import type { CompactDisplayType } from "./format-display.type.js";
import type { NumberNotationType } from "./format-display.type.js";
import type { SignDisplayType } from "./format-display.type.js";
import type { TrailingZeroDisplayType } from "./format-display.type.js";
import type { UseGroupingType } from "./format-display.type.js";
import type { RoundingModeType } from "./rounding-mode.type.js";

/**
 * Fields shared by the number formatters.
 *
 * Omitted fields use the `Intl.NumberFormat` default for that locale, except
 * `roundingMode`, which this package treats as `"halfExpand"` when the
 * formatter is building text and the caller did not set one.
 */
export type NumberFormatFieldsType = {
    /**
     * Locale or locale list passed to `Intl`.
     *
     * @defaultValue The runtime locale.
     */
    locale?: string | readonly string[];
    /**
     * Minimum number of digits after the decimal point.
     *
     * @defaultValue The `Intl` default for the locale.
     */
    minimumFractionDigits?: number;
    /**
     * Maximum number of digits after the decimal point.
     *
     * @defaultValue The `Intl` default for the locale.
     */
    maximumFractionDigits?: number;
    /**
     * Minimum number of significant digits.
     *
     * @defaultValue The `Intl` default for the locale.
     */
    minimumSignificantDigits?: number;
    /**
     * Maximum number of significant digits.
     *
     * @defaultValue The `Intl` default for the locale.
     */
    maximumSignificantDigits?: number;
    /**
     * When grouping separators are shown.
     *
     * @defaultValue `"auto"`
     */
    useGrouping?: UseGroupingType;
    /**
     * Numbering system, such as `"latn"` or `"arab"`.
     *
     * @defaultValue The locale default.
     */
    numberingSystem?: string;
    /**
     * Rounding mode used while formatting.
     *
     * @defaultValue `"halfExpand"`
     */
    roundingMode?: RoundingModeType;
    /**
     * Which signs to show.
     *
     * @defaultValue `"auto"`
     */
    signDisplay?: SignDisplayType;
    /**
     * Whether trailing zeros stay on integers.
     *
     * @defaultValue `"auto"`
     */
    trailingZeroDisplay?: TrailingZeroDisplayType;
    /**
     * Notation for large and small numbers.
     *
     * @defaultValue `"standard"`
     */
    notation?: NumberNotationType;
    /**
     * Compact suffix length. Used when `notation` is `"compact"`.
     *
     * @defaultValue `"short"`
     */
    compactDisplay?: CompactDisplayType;
};
