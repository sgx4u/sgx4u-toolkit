import type { BusinessCalendarType } from "../types/business.type.js";
import type { DateInputType } from "../types/date-input.type.js";

export type DifferenceInBusinessDaysArgumentsType = BusinessCalendarType & {
    later: DateInputType;
    earlier: DateInputType;
};
