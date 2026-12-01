import type { FormatEngineeringNotationArgumentsType } from "./format-engineering-notation.type.js";
import { formatFiniteNumber } from "../utils/format-number.util.js";

/**
 * Formats a finite number with an exponent that is a multiple of 3. `maximumSignificantDigits` defaults to 3.
 *
 * @throws {@link RangeError} When `locale` is invalid.
 */
export function formatEngineeringNotation(
    formatEngineeringNotationArguments: FormatEngineeringNotationArgumentsType,
): string | undefined {
    return formatFiniteNumber({
        value: formatEngineeringNotationArguments.value,
        request: {
            notation: "engineering",
            maximumSignificantDigits:
                formatEngineeringNotationArguments.maximumSignificantDigits ??
                3,
            ...(formatEngineeringNotationArguments.locale === undefined
                ? {}
                : { locale: formatEngineeringNotationArguments.locale }),
        },
        functionName: "formatEngineeringNotation",
    });
}
