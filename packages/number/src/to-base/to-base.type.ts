/** Arguments for `toBase`. */
export type ToBaseArgumentsType = {
    /**
     * The integer to write. A bigint keeps full precision.
     */
    value: number | bigint;
    /**
     * Radix from 2 to 36.
     */
    base: number;
    /**
     * Whether to include the `0` radix prefix, such as `0x`.
     *
     * @defaultValue `false`
     */
    prefix?: boolean;
    /**
     * Minimum number of digits. Shorter results are padded on the left.
     *
     * @defaultValue `1`
     */
    minimumDigits?: number;
};
