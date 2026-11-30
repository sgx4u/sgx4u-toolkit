import type { CurrencyDisplayType } from "../types/format-display.type.js";

/** Arguments for `getCurrencySymbol`. */
export type GetCurrencySymbolArgumentsType = {
    /**
     * ISO 4217 currency code whose symbol, code, or name is returned.
     */
    currency: string;
    /**
     * Locale or locale list passed to `Intl`.
     *
     * @defaultValue The runtime locale, read on each call.
     */
    locale?: string | readonly string[];
    /**
     * How the currency unit is shown.
     *
     * @defaultValue `"symbol"`
     */
    currencyDisplay?: CurrencyDisplayType;
};
