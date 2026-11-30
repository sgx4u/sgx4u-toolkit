import type { DateInputType } from "../types/date-input.type.js";
import type { WeekdayType } from "../types/time.type.js";

export type GetWeekOfMonthArgumentsType = {
    /** The date to read. */
    date: DateInputType;
    /** Zone used to read the calendar day. */
    timeZone?: string;
    /** ISO weekday that starts the week. */
    weekStartsOn?: WeekdayType;
};
