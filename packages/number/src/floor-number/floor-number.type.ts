/** Arguments for `floorNumber`. */
export type FloorNumberArgumentsType = {
    /**
     * The finite number to round toward negative infinity.
     */
    value: number;
    /**
     * Digits after the decimal point. A negative value rounds to tens and hundreds.
     *
     * @defaultValue `0`
     */
    precision?: number;
};
