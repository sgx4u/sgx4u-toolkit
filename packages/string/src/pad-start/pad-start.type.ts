import type { StringUnitType } from "../types/string-unit.type.js";
export type PadStartOptionsType = {
    value: string;
    maximumLength: number;
    /** @defaultValue `" "` */
    padString?: string;
    /** @defaultValue `"grapheme"` */
    unit?: StringUnitType;
};
