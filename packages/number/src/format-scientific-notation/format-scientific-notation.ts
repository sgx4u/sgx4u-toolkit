import type { FormatScientificNotationArgumentsType } from "./format-scientific-notation.type.js";
import { formatFiniteNumber } from "../utils/format-number.util.js";

/**
 * Formats a finite number in scientific notation.
 *
 * @throws {@link RangeError} When `locale` is invalid.
 */
export function formatScientificNotation(
    formatScientificNotationArguments: FormatScientificNotationArgumentsType,
): string | undefined {
    return formatFiniteNumber({
        value: formatScientificNotationArguments.value,
        request: {
            notation: "scientific",
            ...(formatScientificNotationArguments.locale === undefined
                ? {}
                : { locale: formatScientificNotationArguments.locale }),
            ...(formatScientificNotationArguments.maximumSignificantDigits ===
            undefined
                ? {}
                : {
                      maximumSignificantDigits:
                          formatScientificNotationArguments.maximumSignificantDigits,
                  }),
        },
        functionName: "formatScientificNotation",
    });
}
