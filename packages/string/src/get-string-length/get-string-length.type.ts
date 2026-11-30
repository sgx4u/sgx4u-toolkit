import type { StringUnitType } from "../types/string-unit.type.js";

export type GetStringLengthOptionsType = {
    /** The text this function reads. */
    value: string;
    /**
     * The unit to count.
     *
     * @defaultValue `"grapheme"`
     */
    unit?: StringUnitType;
    /**
     * Locale passed to the grapheme segmenter. Ignored for code points and code units.
     *
     * @defaultValue the runtime locale
     */
    locale?: string | readonly string[];
};
