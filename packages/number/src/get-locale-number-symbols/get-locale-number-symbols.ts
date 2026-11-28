import type { LocaleNumberSymbolsType } from "../types/locale-number-symbols.type.js";
import { assertLocale, readLocaleSymbols } from "../utils/intl-locale.util.js";

/**
 * Returns the decimal, group, sign, percent, infinity, NaN, and exponent characters for a locale.
 *
 * @throws {@link RangeError} When `locale` is invalid.
 */
export function getLocaleNumberSymbols(parameters: {
    locale?: string | readonly string[];
}): LocaleNumberSymbolsType {
    if (parameters.locale !== undefined) {
        assertLocale({ locale: parameters.locale });
    }

    const symbols = readLocaleSymbols(parameters.locale);
    return {
        decimal: symbols.decimal,
        group: symbols.group,
        plusSign: symbols.plusSign,
        minusSign: symbols.minusSign,
        percentSign: symbols.percentSign,
        infinity: symbols.infinity,
        nan: symbols.nan,
        exponentSeparator: symbols.exponentSeparator,
    };
}
