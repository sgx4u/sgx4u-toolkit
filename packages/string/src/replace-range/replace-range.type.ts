import type { StringUnitType } from "../types/string-unit.type.js";
export type ReplaceRangeOptionsType = {
    value: string;
    start: number;
    end: number;
    replacement: string;
    /** @defaultValue `"grapheme"` */ unit?: StringUnitType;
};
