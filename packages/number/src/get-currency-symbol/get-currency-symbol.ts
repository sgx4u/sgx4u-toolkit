import type { CurrencyDisplayType } from "../types/format-display.type.js";
import { currencySymbolText } from "../utils/format-number.util.js";

/**
 * Returns the currency symbol, narrow symbol, code, or name.
 *
 * @throws {@link RangeError} When `currency` or `locale` is invalid.
 */
export function getCurrencySymbol(parameters: {
    currency: string;
    locale?: string | readonly string[];
    currencyDisplay?: CurrencyDisplayType;
}): string | undefined {
    return currencySymbolText({
        currency: parameters.currency,
        locale: parameters.locale,
        currencyDisplay: parameters.currencyDisplay ?? "symbol",
    });
}
