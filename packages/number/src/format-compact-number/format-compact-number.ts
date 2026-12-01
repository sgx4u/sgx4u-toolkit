import type { FormatCompactNumberArgumentsType } from "./format-compact-number.type.js";
import { formatFiniteNumber } from "../utils/format-number.util.js";

/**
 * Formats a finite number in compact notation. `compactDisplay` defaults to `short`. Indian locales already use lakh and crore units.
 *
 * @throws {@link RangeError} When `locale`, `numberingSystem`, or `roundingMode` is invalid.
 *
 * @example
 * formatCompactNumber({ value: 1200000, locale: "en-IN" });
 */
export function formatCompactNumber(
    formatCompactNumberArguments: FormatCompactNumberArgumentsType,
): string | undefined {
    const {
        value,
        compactDisplay = "short",
        ...request
    } = formatCompactNumberArguments;
    return formatFiniteNumber({
        value,
        request: {
            ...request,
            compactDisplay,
            notation: "compact",
        },
        functionName: "formatCompactNumber",
    });
}
