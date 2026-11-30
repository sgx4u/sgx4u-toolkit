import type { BusinessCalendarType } from "../types/business.type.js";
import type { DateInputType } from "../types/date-input.type.js";

export type AddBusinessDaysArgumentsType = BusinessCalendarType & {
    /** The starting instant. */
    date: DateInputType;
    /** Business days to add. */
    amount: number;
};
