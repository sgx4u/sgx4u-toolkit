import type { StringUnitType } from "../types/string-unit.type.js";
export type AtStringOptionsType = {
    value: string;
    /** The index. Negative values count from the end. */
    index: number;
    /** @defaultValue `"grapheme"` */
    unit?: StringUnitType;
};
