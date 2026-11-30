import type { StringUnitType } from "../types/string-unit.type.js";
export type SliceStringOptionsType = {
    /** Text to slice. A non-string returns `undefined`. */
    value: string;
    /**
     * Start index in `unit`. Negative indexes count from the end.
     *
     * @defaultValue 0
     */
    start?: number;
    /**
     * Exclusive end. Omit to keep the tail.
     *
     * @defaultValue the length
     */
    end?: number;
    /**
     * `"grapheme"`, `"codePoint"`, or `"codeUnit"`.
     *
     * @defaultValue `"grapheme"`
     */
    unit?: StringUnitType;
};
