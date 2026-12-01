import type { ParseCurrencyArgumentsType } from "./parse-currency.type.js";
import { parseCurrencyText } from "../utils/parse-text.util.js";

/**
 * Strips a locale currency symbol or code, then parses the remaining locale number.
 *
 * @throws {@link RangeError} When `locale` or `currency` is passed and is not valid.
 *
 * @example
 * parseCurrency({ value: "₹1,00,000", locale: "en-IN", currency: "INR" });
 */
export function parseCurrency(
    parseCurrencyArguments: ParseCurrencyArgumentsType,
): number | undefined {
    return parseCurrencyText({
        value: parseCurrencyArguments.value,
        locale: parseCurrencyArguments.locale,
        currency: parseCurrencyArguments.currency,
        functionName: "parseCurrency",
    });
}
