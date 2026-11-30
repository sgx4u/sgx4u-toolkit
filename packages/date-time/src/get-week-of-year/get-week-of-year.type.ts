import type { DateInputType } from "../types/date-input.type.js";
import type {
    TimeZoneOptionsType,
    WeekOptionsType,
} from "../types/options.type.js";

export type GetWeekOfYearArgumentsType = TimeZoneOptionsType &
    WeekOptionsType & {
        /** The date to read. */
        date: DateInputType;
        /**
         * How many days of the year the first week must contain.
         *
         * @defaultValue `1`
         */
        minimumDaysInFirstWeek?: number;
    };
