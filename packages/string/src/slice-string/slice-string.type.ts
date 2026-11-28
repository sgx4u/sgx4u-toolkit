import type { StringUnitType } from "../types/string-unit.type.js";
export type SliceStringOptionsType = {
    value: string;
    /** @defaultValue 0 */
    start?: number;
    /** Exclusive end. Omit to keep the tail. */
    end?: number;
    /** @defaultValue `"grapheme"` */
    unit?: StringUnitType;
};
