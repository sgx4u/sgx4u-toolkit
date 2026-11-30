import type {
    SignDisplayType,
    UnitDisplayType,
    UseGroupingType,
} from "../types/format-display.type.js";
import type { RoundingModeType } from "../types/rounding-mode.type.js";

/** Arguments for `formatUnit`. */
export type FormatUnitArgumentsType = {
    /**
     * The finite number to format with `unit`.
     */
    value: number;
    /**
     * An `Intl` unit name, such as `"meter"` or `"celsius"`.
     */
    unit: string;
    /**
     * Locale or locale list passed to `Intl`.
     *
     * @defaultValue The runtime locale, read on each call.
     */
    locale?: string | readonly string[];
    /**
     * How the unit name is spelled.
     *
     * @defaultValue `"short"`
     */
    unitDisplay?: UnitDisplayType;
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
};
