import type { DateInputType } from "../types/date-input.type.js";
import type { TimeZoneOptionsType } from "../types/options.type.js";

export type GetDatePartsArgumentsType = TimeZoneOptionsType & {
    /** The instant to read. */
    date: DateInputType;
};
