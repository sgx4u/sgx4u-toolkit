import type { FormatPercentArgumentsType } from "./format-percent.type.js";
import { formatFiniteNumber } from "../utils/format-number.util.js";

/**
 * Formats a ratio as a percent. `0.25` is 25 percent. This is the opposite direction from {@link parsePercent}.
 *
 * @throws {@link RangeError} When `locale`, `numberingSystem`, or `roundingMode` is invalid.
 *
 * @example
 * formatPercent({ value: 0.25, locale: "en-US" });
 */
export function formatPercent(
    formatPercentArguments: FormatPercentArgumentsType,
): string | undefined {
    const { value, ...request } = formatPercentArguments;
    return formatFiniteNumber({
        value,
        request: { ...request, style: "percent" },
        functionName: "formatPercent",
    });
}
