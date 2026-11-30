import type { StringUnitType } from "../types/string-unit.type.js";
export type TakeLastOptionsType = {
    /** Text to read. A non-string returns `undefined`. */
    value: string;
    /** How many units to take or drop. */
    count: number;
    /**
     * `"grapheme"`, `"codePoint"`, or `"codeUnit"`.
     *
     * @defaultValue `"grapheme"`
     */
    unit?: StringUnitType;
};
