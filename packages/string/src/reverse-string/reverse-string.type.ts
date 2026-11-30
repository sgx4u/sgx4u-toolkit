import type { StringUnitType } from "../types/string-unit.type.js";
export type ReverseStringOptionsType = {
    /** Text to reverse. A bare string is also accepted. */
    value: string;
    /**
     * `"grapheme"`, `"codePoint"`, or `"codeUnit"`.
     *
     * @defaultValue `"grapheme"`
     */
    unit?: StringUnitType;
};
