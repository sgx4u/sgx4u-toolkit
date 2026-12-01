import type { FormatNumberRangeArgumentsType } from "./format-number-range.type.js";
import { formatFiniteRange } from "../utils/format-number.util.js";

/**
 * Formats a finite numeric range. Uses `Intl.NumberFormat.formatRange` when it exists, otherwise joins the two formatted numbers with an en dash.
 *
 * @throws {@link RangeError} When `locale`, `numberingSystem`, or `roundingMode` is invalid.
 */
export function formatNumberRange(
    formatNumberRangeArguments: FormatNumberRangeArgumentsType,
): string | undefined {
    const { start, end, ...request } = formatNumberRangeArguments;
    return formatFiniteRange({
        start,
        end,
        request,
        functionName: "formatNumberRange",
    });
}
