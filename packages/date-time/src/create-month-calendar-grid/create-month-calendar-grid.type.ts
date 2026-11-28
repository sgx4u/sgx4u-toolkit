import type {
    TimeZoneOptionsType,
    WeekOptionsType,
} from "../types/options.type.js";

/** How a month is laid out as weeks. */
export type MonthCalendarOptionsType = TimeZoneOptionsType &
    WeekOptionsType & {
        /**
         * Whether the grid always has six weeks.
         *
         * @defaultValue `false`
         */
        fixedWeekCount?: boolean;
    };

export type CreateMonthCalendarGridParamsType = MonthCalendarOptionsType & {
    year: number;
    /** The month, from 1 through 12. */
    month: number;
};
