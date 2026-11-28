import type {
    CompactDisplayType,
    CurrencyDisplayType,
    CurrencySignType,
    NumberNotationType,
    SignDisplayType,
    TrailingZeroDisplayType,
    UseGroupingType,
} from "../types/format-display.type.js";
import type { RoundingModeType } from "../types/rounding-mode.type.js";
import { formatFiniteNumber } from "../utils/format-number.util.js";

/**
 * Formats a finite amount as currency. `currency` is required on the call or on a `createNumber` instance.
 *
 * @throws {@link RangeError} When `currency` is missing or `locale`, `currency`, `numberingSystem`, or `roundingMode` is invalid.
 */
export function formatCurrency(parameters: {
    value: number;
    currency: string;
    currencyDisplay?: CurrencyDisplayType;
    currencySign?: CurrencySignType;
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
    return formatFiniteNumber({
        value,
        request: { ...request, style: "currency" },
    });
}
