import type {
    SignDisplayType,
    UseGroupingType,
} from "../types/format-display.type.js";
import type { RoundingModeType } from "../types/rounding-mode.type.js";
import { formatFiniteRange } from "../utils/format-number.util.js";

/**
 * Formats a finite numeric range. Uses `Intl.NumberFormat.formatRange` when it exists, otherwise joins the two formatted numbers with an en dash.
 *
 * @throws {@link RangeError} When `locale`, `numberingSystem`, or `roundingMode` is invalid.
 */
export function formatNumberRange(parameters: {
    start: number;
    end: number;
    locale?: string | readonly string[];
    minimumFractionDigits?: number;
    maximumFractionDigits?: number;
    useGrouping?: UseGroupingType;
    numberingSystem?: string;
    roundingMode?: RoundingModeType;
    signDisplay?: SignDisplayType;
}): string | undefined {
    const { start, end, ...request } = parameters;
    return formatFiniteRange({ start, end, request });
}
