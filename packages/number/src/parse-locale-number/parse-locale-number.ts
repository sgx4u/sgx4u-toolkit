import type { ParseLocaleNumberArgumentsType } from "./parse-locale-number.type.js";
import { parseLocaleNumberText } from "../utils/parse-text.util.js";

/**
 * Parses a locale-formatted number, including grouping separators such as Indian `12,34,567.89` and German `1.234,56`.
 *
 * @throws {@link RangeError} When `locale` is not a valid locale.
 *
 * @example
 * parseLocaleNumber({ value: "1.234,56", locale: "de-DE" });
 */
export function parseLocaleNumber(
    parseLocaleNumberArguments: ParseLocaleNumberArgumentsType,
): number | undefined {
    return parseLocaleNumberText({
        value: parseLocaleNumberArguments.value,
        locale: parseLocaleNumberArguments.locale,
        functionName: "parseLocaleNumber",
    });
}
