import type { WeekdayType } from "../types/time.type.js";

export type GetNthWeekdayOfMonthArgumentsType = {
    /** The Gregorian year. */
    year: number;
    /** The month, from 1 through 12. */
    month: number;
    /** ISO weekday, Monday `1` through Sunday `7`. */
    weekday: WeekdayType;
    /** An integer from 1 through 5, or from -5 through -1. */
    occurrence: number;
    /** Zone used for the result instant. */
    timeZone?: string;
};
