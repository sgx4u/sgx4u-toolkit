/** Arguments for `parsePercent`. */
export type ParsePercentArgumentsType = {
    /**
     * A percentage as text or a number. `"25%"`, `"25"`, and `25` are all `0.25`.
     */
    value: string | number;
    /**
     * Locale or locale list passed to `Intl`.
     *
     * @defaultValue The runtime locale, read on each call.
     */
    locale?: string | readonly string[];
};
