import type { DateInputType } from "../types/date-input.type.js";
import type { TimeUnitType, WeekdayType } from "../types/time.type.js";

export type IsSameUnitArgumentsType = {
    /** The first date. */
    first: DateInputType;
    /** The second date. */
    second: DateInputType;
    /** The unit to compare. */
    unit: TimeUnitType;
    /** Zone used to read unit boundaries. */
    timeZone?: string;
    /** ISO weekday that starts the week. */
    weekStartsOn?: WeekdayType;
};
