import type {
    FiscalYearOptionsType,
    TimeZoneOptionsType,
} from "../types/options.type.js";

export type GetFiscalYearIntervalParamsType = FiscalYearOptionsType &
    TimeZoneOptionsType & {
        /** The fiscal year label, such as 2027 for an April-to-March year. */
        fiscalYear: number;
    };
