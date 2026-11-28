import type { StringUnitType } from "../types/string-unit.type.js";
export type PadEndOptionsType = {
    value: string;
    maximumLength: number;
    /** @defaultValue `" "` */
    padString?: string;
    /** @defaultValue `"grapheme"` */
    unit?: StringUnitType;
};
