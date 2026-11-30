/** Arguments for `truncateNumber`. */
export type TruncateNumberArgumentsType = {
    /**
     * The finite number to round toward zero.
     */
    value: number;
    /**
     * Digits after the decimal point. A negative value rounds to tens and hundreds.
     *
     * @defaultValue `0`
     */
    precision?: number;
};
