import type { FormatCurrencyArgumentsType } from "./format-currency.type.js";
import { formatFiniteNumber } from "../utils/format-number.util.js";

/**
 * Formats a finite amount as currency. `currency` is required on the call or on a `createNumber` instance.
 *
 * @throws {@link RangeError} When `currency` is missing or `locale`, `currency`, `numberingSystem`, or `roundingMode` is invalid.
 */
export function formatCurrency(
    formatCurrencyArguments: FormatCurrencyArgumentsType,
): string | undefined {
    const { value, ...request } = formatCurrencyArguments;
    return formatFiniteNumber({
        value,
        request: { ...request, style: "currency" },
        functionName: "formatCurrency",
    });
}
