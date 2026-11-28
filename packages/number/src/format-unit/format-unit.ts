import type {
    SignDisplayType,
    UnitDisplayType,
    UseGroupingType,
} from "../types/format-display.type.js";
import type { RoundingModeType } from "../types/rounding-mode.type.js";
import { formatFiniteNumber } from "../utils/format-number.util.js";

/**
 * Formats a finite number with an `Intl` unit.
 *
 * @throws {@link RangeError} When `unit`, `locale`, `numberingSystem`, or `roundingMode` is invalid.
 */
export function formatUnit(parameters: {
    value: number;
    unit: string;
    locale?: string | readonly string[];
    unitDisplay?: UnitDisplayType;
    minimumFractionDigits?: number;
    maximumFractionDigits?: number;
    useGrouping?: UseGroupingType;
    numberingSystem?: string;
    roundingMode?: RoundingModeType;
    signDisplay?: SignDisplayType;
}): string | undefined {
    const { value, unit, unitDisplay = "short", ...request } = parameters;
    return formatFiniteNumber({
        value,
        request: {
            ...request,
            unit,
            unitDisplay,
            style: "unit",
        },
    });
}
