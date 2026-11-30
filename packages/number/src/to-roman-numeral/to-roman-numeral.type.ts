/** Arguments for `toRomanNumeral`. */
export type ToRomanNumeralArgumentsType = {
    /**
     * The positive integer to convert.
     */
    value: number;
    /**
     * `"standard"` covers 1 to 3999. `"extended"` covers larger values with parentheses for thousands.
     *
     * @defaultValue `"standard"`
     */
    style?: "standard" | "extended";
};
