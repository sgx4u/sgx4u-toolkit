/** Arguments for `formatScientificNotation`. */
export type FormatScientificNotationArgumentsType = {
    /**
     * The finite number to format in scientific notation.
     */
    value: number;
    /**
     * Locale or locale list passed to `Intl`.
     *
     * @defaultValue The runtime locale, read on each call.
     */
    locale?: string | readonly string[];
    /**
     * Maximum number of significant digits.
     *
     * @defaultValue The `Intl` default for the locale.
     */
    maximumSignificantDigits?: number;
};
