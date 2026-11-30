/** Arguments for `parseCurrency`. */
export type ParseCurrencyArgumentsType = {
    /**
     * Locale currency text, including a symbol or code.
     */
    value: string;
    /**
     * Locale or locale list passed to `Intl`.
     *
     * @defaultValue The runtime locale, read on each call.
     */
    locale?: string | readonly string[];
    /**
     * Currency to validate against. Omitted text is still parsed.
     *
     * @defaultValue Omitted. The symbol or code in the text is enough.
     */
    currency?: string;
};
