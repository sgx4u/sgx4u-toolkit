import type { ByteStandardType } from "./byte-standard.type.js";
import type {
    CompactDisplayType,
    CurrencyDisplayType,
    SignDisplayType,
    TrailingZeroDisplayType,
    UseGroupingType,
} from "./format-display.type.js";
import type { QuantileMethodType } from "./quantile-method.type.js";
import type { RoundingModeType } from "./rounding-mode.type.js";

/**
 * Defaults bound by `createNumber`.
 *
 * Every field is optional. An omitted field keeps the package default.
 * Per-call properties on an instance method replace the bound value.
 */
export type NumberConfigType = {
    /**
     * Locale or locale list passed to `Intl` when a call omits `locale`.
     *
     * @defaultValue The runtime locale.
     */
    locale?: string | readonly string[];
    /**
     * Currency code used when a call omits `currency`.
     *
     * Currency formatting still throws when neither the call nor the config
     * provides one.
     *
     * @defaultValue None.
     */
    currency?: string;
    /** @defaultValue `"symbol"` */
    currencyDisplay?: CurrencyDisplayType;
    /**
     * Rounding mode used when a call omits one.
     *
     * @defaultValue `"halfExpand"`
     */
    roundingMode?: RoundingModeType;
    /**
     * When grouping separators are shown.
     *
     * @defaultValue `"auto"`
     */
    useGrouping?: UseGroupingType;
    /**
     * Numbering system passed to `Intl` when a call omits one.
     *
     * @defaultValue The locale default.
     */
    numberingSystem?: string;
    /**
     * Compact suffix length.
     *
     * @defaultValue `"short"`
     */
    compactDisplay?: CompactDisplayType;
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
     * Byte scale used by byte helpers on the instance.
     *
     * @defaultValue `"SI"`
     */
    byteStandard?: ByteStandardType;
    /**
     * Generator for non-secure random helpers. Must return a number in `[0, 1)`.
     *
     * @defaultValue `Math.random`
     */
    random?: () => number;
    /**
     * Absolute difference that still counts as equal.
     *
     * @defaultValue `0`
     */
    absoluteTolerance?: number;
    /**
     * Relative difference that still counts as equal, scaled by the larger magnitude.
     *
     * @defaultValue `Number.EPSILON * 8`
     */
    relativeTolerance?: number;
    /**
     * Quantile method used when a call omits `method`.
     *
     * @defaultValue `"linear"`
     */
    percentileMethod?: QuantileMethodType;
};
