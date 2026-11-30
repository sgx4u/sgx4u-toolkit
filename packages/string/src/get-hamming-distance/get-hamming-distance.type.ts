import type { StringUnitType } from "../types/string-unit.type.js";

/** The distance is undefined when the two strings have different lengths in `unit`. */
export type GetHammingDistanceOptionsType = {
    /** The first string. */
    first: string;
    /** The second string. */
    second: string;
    /**
     * The unit each position counts.
     *
     * @defaultValue `"grapheme"`
     */
    unit?: StringUnitType;
};
