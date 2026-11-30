import type {
    CompactDisplayType,
    NumberNotationType,
    SignDisplayType,
    TrailingZeroDisplayType,
    UseGroupingType,
} from "../types/format-display.type.js";
import type { RoundingModeType } from "../types/rounding-mode.type.js";

/** Arguments for `formatNumber`. */
export type FormatNumberArgumentsType = {
    /**
     * The finite number to format. A non-finite value returns `undefined`.
     */
    value: number;
    /**
     * Locale or locale list passed to `Intl`.
     *
     * @defaultValue The runtime locale, read on each call.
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
     * Numbering system passed to `Intl`, such as `"latn"` or `"arab"`.
     *
     * @defaultValue The locale default.
     */
    numberingSystem?: string;
    /**
     * How halfway cases round.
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
     * Compact suffix length.
     *
     * @defaultValue `"short"`
     */
    compactDisplay?: CompactDisplayType;
};
