import type { DurationType } from "../types/duration.type.js";
import type { DateInputType } from "../types/date-input.type.js";
import type { TimeZoneOptionsType } from "../types/options.type.js";

export type SplitIntervalArgumentsType = TimeZoneOptionsType & {
    /** The inclusive start of the half-open interval to split. */
    start: DateInputType;
    /** The exclusive end of the half-open interval to split. */
    end: DateInputType;
    /** A positive duration for each piece except the last. */
    step: DurationType;
};
