/** Arguments for `ceilNumber`. */
export type CeilNumberArgumentsType = {
    /**
     * The finite number to round toward positive infinity.
     */
    value: number;
    /**
     * Digits after the decimal point. A negative value rounds to tens and hundreds.
     *
     * @defaultValue `0`
     */
    precision?: number;
};
