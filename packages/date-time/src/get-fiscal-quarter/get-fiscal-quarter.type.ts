import type { DateInputType } from "../types/date-input.type.js";
import type {
    FiscalYearOptionsType,
    TimeZoneOptionsType,
} from "../types/options.type.js";

export type GetFiscalQuarterArgumentsType = FiscalYearOptionsType &
    TimeZoneOptionsType & {
        /** The date to read. */
        date: DateInputType;
    };
