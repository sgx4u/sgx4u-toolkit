/** Arguments for `parseLocaleNumber`. */
export type ParseLocaleNumberArgumentsType = {
    /**
     * Locale-formatted number text, including grouping separators.
     */
    value: string;
    /**
     * Locale or locale list passed to `Intl`.
     *
     * @defaultValue The runtime locale, read on each call.
     */
    locale?: string | readonly string[];
};
