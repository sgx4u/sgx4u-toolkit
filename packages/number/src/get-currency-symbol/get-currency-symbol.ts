import type { GetCurrencySymbolArgumentsType } from "./get-currency-symbol.type.js";
import { currencySymbolText } from "../utils/format-number.util.js";

/**
 * Returns the currency symbol, narrow symbol, code, or name.
 *
 * @throws {@link RangeError} When `currency` or `locale` is invalid.
 */
export function getCurrencySymbol(
    getCurrencySymbolArguments: GetCurrencySymbolArgumentsType,
): string | undefined {
    return currencySymbolText({
        currency: getCurrencySymbolArguments.currency,
        locale: getCurrencySymbolArguments.locale,
        currencyDisplay: getCurrencySymbolArguments.currencyDisplay ?? "symbol",
        functionName: "getCurrencySymbol",
    });
}
