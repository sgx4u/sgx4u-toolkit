import type { StringUnitType } from "../types/string-unit.type.js";
export type InsertStringOptionsType = {
    value: string;
    index: number;
    insertion: string;
    /** @defaultValue `"grapheme"` */ unit?: StringUnitType;
};
