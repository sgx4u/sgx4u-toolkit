import type { HolidayRuleType } from "../types/holiday.type.js";

export type GetHolidaysInYearArgumentsType = {
    year: number;
    rules: readonly HolidayRuleType[];
};
