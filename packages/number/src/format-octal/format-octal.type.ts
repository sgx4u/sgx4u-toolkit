/** Arguments for `formatOctal`. */
export type FormatOctalArgumentsType = {
    /**
     * The integer to write as octal.
     */
    value: number | bigint;
    /**
     * Whether to start the text with `0o`.
     *
     * @defaultValue `true`
     */
    prefix?: boolean;
    /**
     * Minimum number of digits. Shorter results are padded on the left.
     *
     * @defaultValue `1`
     */
    minimumDigits?: number;
};
