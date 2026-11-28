import type { DateInputType } from "../types/date-input.type.js";

export type ClampDateParamsType = {
    date: DateInputType;
    /** Inclusive start of the range. */
    start: DateInputType;
    /** Inclusive end of the range. */
    end: DateInputType;
};
