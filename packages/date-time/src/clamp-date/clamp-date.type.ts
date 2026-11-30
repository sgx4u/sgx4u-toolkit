import type { DateInputType } from "../types/date-input.type.js";

export type ClampDateArgumentsType = {
    /** The date to limit. */
    date: DateInputType;
    /** Inclusive start of the range. */
    start: DateInputType;
    /** Inclusive end of the range. */
    end: DateInputType;
};
