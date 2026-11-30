/** Arguments for `formatEngineeringNotation`. */
export type FormatEngineeringNotationArgumentsType = {
    /**
     * The finite number to format with an exponent that is a multiple of 3.
     */
    value: number;
    /**
     * Locale or locale list passed to `Intl`.
     *
     * @defaultValue The runtime locale, read on each call.
     */
    locale?: string | readonly string[];
    /**
     * How many significant digits to keep. The exponent stays a multiple of 3.
     *
     * @defaultValue `3`
     */
    maximumSignificantDigits?: number;
};
