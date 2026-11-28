import type { StringUnitType } from "../types/string-unit.type.js";

/** An adjacent transposition of two units costs 1. */
export type GetDamerauLevenshteinDistanceOptionsType = {
    first: string;
    second: string;
    /**
     * The unit each edit counts.
     *
     * @defaultValue `"grapheme"`
     */
    unit?: StringUnitType;
};
