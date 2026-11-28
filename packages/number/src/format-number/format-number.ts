import type {
    CompactDisplayType,
    NumberNotationType,
    SignDisplayType,
    TrailingZeroDisplayType,
    UseGroupingType,
} from "../types/format-display.type.js";
import type { RoundingModeType } from "../types/rounding-mode.type.js";
import { formatFiniteNumber } from "../utils/format-number.util.js";

/**
 * Formats a finite number with `Intl.NumberFormat`. A non-finite value returns `undefined` and is not printed as `NaN` or infinity.
 *
 * @throws {@link RangeError} When `locale`, `numberingSystem`, or `roundingMode` is invalid.
 */
export function formatNumber(parameters: {
    value: number;
    locale?: string | readonly string[];
    minimumFractionDigits?: number;
    maximumFractionDigits?: number;
    minimumSignificantDigits?: number;
    maximumSignificantDigits?: number;
    useGrouping?: UseGroupingType;
    numberingSystem?: string;
    roundingMode?: RoundingModeType;
    signDisplay?: SignDisplayType;
    trailingZeroDisplay?: TrailingZeroDisplayType;
    notation?: NumberNotationType;
    compactDisplay?: CompactDisplayType;
}): string | undefined {
    const { value, ...request } = parameters;
    return formatFiniteNumber({ value, request });
}
