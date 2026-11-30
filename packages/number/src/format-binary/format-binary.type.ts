/** Arguments for `formatBinary`. */
export type FormatBinaryArgumentsType = {
    /**
     * The integer to write as binary.
     */
    value: number | bigint;
    /**
     * Whether to start the text with `0b`.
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
