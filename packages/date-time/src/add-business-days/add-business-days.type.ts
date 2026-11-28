import type { BusinessCalendarType } from "../types/business.type.js";
import type { DateInputType } from "../types/date-input.type.js";

export type AddBusinessDaysArgumentsType = BusinessCalendarType & {
    date: DateInputType;
    /** Business days to add. */
    amount: number;
};
