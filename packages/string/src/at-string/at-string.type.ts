import type { StringUnitType } from "../types/string-unit.type.js";
export type AtStringOptionsType = {
    /** Text to index. A non-string returns `undefined`. */
    value: string;
    /** The index. Negative values count from the end. */
    index: number;
    /**
     * `"grapheme"`, `"codePoint"`, or `"codeUnit"`.
     *
     * @defaultValue `"grapheme"`
     */
    unit?: StringUnitType;
};
