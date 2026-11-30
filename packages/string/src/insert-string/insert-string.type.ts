import type { StringUnitType } from "../types/string-unit.type.js";
export type InsertStringOptionsType = {
    /** Text to edit. A non-string returns `undefined`. */
    value: string;
    /**
     * Unit index. The length appends. Out of range is clamped. Negative indexes count from the end.
     */
    index: number;
    /** Text to insert. */
    insertion: string;
    /**
     * `"grapheme"`, `"codePoint"`, or `"codeUnit"`.
     *
     * @defaultValue `"grapheme"`
     */
    unit?: StringUnitType;
};
