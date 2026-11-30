import type { StringUnitType } from "../types/string-unit.type.js";
export type PadStartOptionsType = {
    /** The text this function reads. */
    value: string;
    /** The length to reach, in the chosen unit. */
    maximumLength: number;
    /**
     * The `padString` value.
     *
     * @defaultValue `" "`
     */
    padString?: string;
    /**
     * The unit used to measure the text.
     *
     * @defaultValue `"grapheme"`
     */
    unit?: StringUnitType;
};
