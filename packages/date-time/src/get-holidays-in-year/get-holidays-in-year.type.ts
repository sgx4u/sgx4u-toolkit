import type { HolidayRuleType } from "../types/holiday.type.js";

export type GetHolidaysInYearParamsType = {
    year: number;
    rules: readonly HolidayRuleType[];
};
