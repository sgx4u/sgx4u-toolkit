import type { StringUnitType } from "../types/string-unit.type.js";

export type PadOptionsType = {
    /** The text this function reads. */
    value: string;
    /** The length to reach, in `unit`. */
    maximumLength: number;
    /**
     * Text to repeat. An empty string throws.
     *
     * @defaultValue `" "`
     */
    padString?: string;
    /**
     * Where the original text sits.
     *
     * @defaultValue `"center"`
     */
    align?: "start" | "end" | "center";
    /**
     * The unit of `maximumLength`.
     *
     * @defaultValue `"grapheme"`
     */
    unit?: StringUnitType;
};
