import type { TruncationLocationType } from "../types/string-unit.type.js";
export type TruncateToDisplayWidthOptionsType = {
    value: string;
    /** The maximum display width of the result. */
    maximumWidth: number;
    /** @defaultValue `"\u2026"` */
    omission?: string;
    /** @defaultValue `"end"` */
    location?: TruncationLocationType;
};
