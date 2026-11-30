import type { DateInputType } from "../types/date-input.type.js";
import type {
    TimeZoneOptionsType,
    WeekOptionsType,
} from "../types/options.type.js";
import type { CalendarUnitType } from "../types/time.type.js";

export type DifferenceInCalendarUnitArgumentsType = TimeZoneOptionsType &
    WeekOptionsType & {
        /** The end instant. */
        later: DateInputType;
        /** The start instant. */
        earlier: DateInputType;
        /** `"year"`, `"quarter"`, `"month"`, `"week"`, or `"day"`. */
        unit: CalendarUnitType;
    };
