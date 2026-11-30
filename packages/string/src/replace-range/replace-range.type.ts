import type { StringUnitType } from "../types/string-unit.type.js";
export type ReplaceRangeOptionsType = {
    /** Text to edit. A non-string returns `undefined`. */
    value: string;
    /** Start index in `unit`. Negative indexes count from the end. */
    start: number;
    /** Exclusive end index. `start` after `end` throws `RangeError`. */
    end: number;
    /** Text that replaces the range. */
    replacement: string;
    /**
     * `"grapheme"`, `"codePoint"`, or `"codeUnit"`.
     *
     * @defaultValue `"grapheme"`
     */
    unit?: StringUnitType;
};
