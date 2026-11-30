import type { StringUnitType } from "../types/string-unit.type.js";

/** The coefficient uses adjacent pairs of `unit`. */
export type GetDiceCoefficientOptionsType = {
    /** The first string. */
    first: string;
    /** The second string. */
    second: string;
    /**
     * The unit each bigram is built from.
     *
     * @defaultValue `"grapheme"`
     */
    unit?: StringUnitType;
};
