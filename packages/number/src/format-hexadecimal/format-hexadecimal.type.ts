/** Arguments for `formatHexadecimal`. */
export type FormatHexadecimalArgumentsType = {
    /**
     * The integer to write as hexadecimal.
     */
    value: number | bigint;
    /**
     * Whether to start the text with `0x`.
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
    /**
     * Whether letter digits are uppercase.
     *
     * @defaultValue `false`
     */
    uppercase?: boolean;
};
