import type { DateInputType } from "../types/date-input.type.js";
import type {
    FiscalYearOptionsType,
    TimeZoneOptionsType,
} from "../types/options.type.js";

export type GetFiscalYearParamsType = FiscalYearOptionsType &
    TimeZoneOptionsType & {
        date: DateInputType;
    };
