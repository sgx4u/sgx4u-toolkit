import type { DateInputType } from "../types/date-input.type.js";
import type { TimeZoneOptionsType } from "../types/options.type.js";

export type FormatRFC2822DateArgumentsType = TimeZoneOptionsType & {
    date: DateInputType;
};
