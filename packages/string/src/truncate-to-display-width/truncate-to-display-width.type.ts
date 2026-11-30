import type { TruncationLocationType } from "../types/string-unit.type.js";
export type TruncateToDisplayWidthOptionsType = {
    /** Text to shorten. A non-string returns `undefined`. */
    value: string;
    /** The maximum display width of the result. */
    maximumWidth: number;
    /**
     * Text that marks the cut. Its display width counts.
     *
     * @defaultValue `"\u2026"`
     */
    omission?: string;
    /**
     * `"end"`, `"start"`, or `"middle"`.
     *
     * @defaultValue `"end"`
     */
    location?: TruncationLocationType;
};
