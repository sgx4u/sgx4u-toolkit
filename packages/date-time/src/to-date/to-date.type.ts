import type { DateInputType } from "../types/date-input.type.js";
import type { TimeZoneOptionsType } from "../types/options.type.js";

export type ToDateArgumentsType = TimeZoneOptionsType & {
    /** A `Date`, a millisecond timestamp, or a strict date string. */
    date: DateInputType;
};
