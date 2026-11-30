import type {
    StringUnitType,
    TruncationLocationType,
} from "../types/string-unit.type.js";

export type TruncateOptionsType = {
    /** Text to shorten. A non-string returns `undefined`. */
    value: string;
    /** The maximum length of the result, in `unit`. */
    maximumLength: number;
    /**
     * Text that replaces the removed part.
     *
     * @defaultValue `"\u2026"`
     */
    omission?: string;
    /**
     * Which side of the text is kept.
     *
     * @defaultValue `"end"`
     */
    location?: TruncationLocationType;
    /**
     * The unit of `maximumLength`.
     *
     * @defaultValue `"grapheme"`
     */
    unit?: StringUnitType;
    /**
     * When `location` is `"end"`, trim the kept text back to the last match.
     *
     * @defaultValue The kept text is not trimmed back.
     */
    separator?: string | RegExp;
};
