import type {
    CalendarDateType,
    TimeRangeType,
    WeekdayType,
} from "./time.type.js";

/**
 * Weekly opening hours. A range whose end is not after its start continues
 * into the next day. `closures` removes a whole calendar day, including
 * the overnight part that starts that day.
 */
export type WeeklyScheduleType = {
    hours: Partial<Record<WeekdayType, readonly TimeRangeType[]>>;
    closures?: readonly CalendarDateType[];
};
