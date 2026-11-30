import type { FormatUnitArgumentsType } from "./format-unit.type.js";
import { formatFiniteNumber } from "../utils/format-number.util.js";

/**
 * Formats a finite number with an `Intl` unit.
 *
 * @throws {@link RangeError} When `unit`, `locale`, `numberingSystem`, or `roundingMode` is invalid.
 */
export function formatUnit(
    formatUnitArguments: FormatUnitArgumentsType,
): string | undefined {
    const {
        value,
        unit,
        unitDisplay = "short",
        ...request
    } = formatUnitArguments;
    return formatFiniteNumber({
        value,
        request: {
            ...request,
            unit,
            unitDisplay,
            style: "unit",
        },
        functionName: "formatUnit",
    });
}
