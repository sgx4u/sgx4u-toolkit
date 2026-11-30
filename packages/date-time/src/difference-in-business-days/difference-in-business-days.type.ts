import type { BusinessCalendarType } from "../types/business.type.js";
import type { DateInputType } from "../types/date-input.type.js";

export type DifferenceInBusinessDaysArgumentsType = BusinessCalendarType & {
    /** The end date. */
    later: DateInputType;
    /** The start date. */
    earlier: DateInputType;
};
