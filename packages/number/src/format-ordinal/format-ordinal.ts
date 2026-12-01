import type { FormatOrdinalArgumentsType } from "./format-ordinal.type.js";
import { formatOrdinalText } from "../utils/format-number.util.js";

/**
 * Formats the integer part of a finite number as an ordinal. English uses st, nd, rd, and th. French uses er and e. German uses a trailing period. Other locales return the formatted integer.
 *
 * @throws {@link RangeError} When `locale` is invalid.
 */
export function formatOrdinal(
    formatOrdinalArguments: FormatOrdinalArgumentsType,
): string | undefined {
    return formatOrdinalText({
        value: formatOrdinalArguments.value,
        locale: formatOrdinalArguments.locale,
        functionName: "formatOrdinal",
    });
}
