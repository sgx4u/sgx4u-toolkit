import type { StringUnitType } from "../types/string-unit.type.js";

/** The subsequence does not have to be contiguous. */
export type GetLongestCommonSubsequenceOptionsType = {
    /** The first string. */
    first: string;
    /** The second string. */
    second: string;
    /**
     * The unit the subsequence is built from.
     *
     * @defaultValue `"grapheme"`
     */
    unit?: StringUnitType;
};
