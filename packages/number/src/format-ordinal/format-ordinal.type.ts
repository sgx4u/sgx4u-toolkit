/** Arguments for `formatOrdinal`. */
export type FormatOrdinalArgumentsType = {
    /**
     * The finite number whose integer part is formatted.
     */
    value: number;
    /**
     * Locale or locale list passed to `Intl`.
     *
     * @defaultValue The runtime locale, read on each call.
     */
    locale?: string | readonly string[];
};
