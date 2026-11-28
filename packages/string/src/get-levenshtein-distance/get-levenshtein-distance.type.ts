import type { StringUnitType } from "../types/string-unit.type.js";

/**
 * Distance is counted in `unit`. The default unit is a grapheme.
 */
export type GetLevenshteinDistanceOptionsType = {
    first: string;
    second: string;
    /**
     * The unit each insertion, deletion, or substitution counts.
     *
     * @defaultValue `"grapheme"`
     */
    unit?: StringUnitType;
};
