import type { DateInputType } from "../types/date-input.type.js";
import type { IntervalType } from "../types/interval.type.js";

export type IsWithinIntervalArgumentsType = {
    /** The date to test. */
    date: DateInputType;
    /** The half-open interval. */
    interval: IntervalType;
};
