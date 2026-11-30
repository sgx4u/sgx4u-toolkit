import type { DateInputType } from "../types/date-input.type.js";
import type {
    FiscalYearOptionsType,
    TimeZoneOptionsType,
} from "../types/options.type.js";

export type GetFiscalYearArgumentsType = FiscalYearOptionsType &
    TimeZoneOptionsType & {
        /** The date to label. */
        date: DateInputType;
    };
