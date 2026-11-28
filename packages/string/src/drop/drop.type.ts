import type { StringUnitType } from "../types/string-unit.type.js";
export type DropOptionsType = {
    value: string;
    /** How many units to take or drop. */
    count: number;
    /** @defaultValue `"grapheme"` */
    unit?: StringUnitType;
};
