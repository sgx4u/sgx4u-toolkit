import type { DateInputType } from "../types/date-input.type.js";
import type { TimeZoneOptionsType } from "../types/options.type.js";
import type { WeekdayType } from "../types/time.type.js";

export type GetNextWeekdayArgumentsType = TimeZoneOptionsType & {
    /** The date to step from. */
    date: DateInputType;
    /** ISO weekday, Monday `1` through Sunday `7`. */
    weekday: WeekdayType;
    /**
     * When `true`, a date that is already that weekday returns the start of that day.
     *
     * @defaultValue `false`
     */
    includeCurrentDay?: boolean;
};
