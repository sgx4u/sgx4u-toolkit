import { formatFiniteNumber } from "../utils/format-number.util.js";

/**
 * Formats a finite number with an exponent that is a multiple of 3. `maximumSignificantDigits` defaults to 3.
 *
 * @throws {@link RangeError} When `locale` is invalid.
 */
export function formatEngineeringNotation(parameters: {
    value: number;
    locale?: string | readonly string[];
    maximumSignificantDigits?: number;
}): string | undefined {
    return formatFiniteNumber({
        value: parameters.value,
        request: {
            notation: "engineering",
            maximumSignificantDigits: parameters.maximumSignificantDigits ?? 3,
            ...(parameters.locale === undefined
                ? {}
                : { locale: parameters.locale }),
        },
    });
}
