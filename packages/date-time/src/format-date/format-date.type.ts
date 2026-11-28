import type { DateInputType } from "../types/date-input.type.js";
import type {
    LocaleOptionsType,
    TimeZoneOptionsType,
} from "../types/options.type.js";

export type FormatDateParamsType = TimeZoneOptionsType &
    LocaleOptionsType & {
        date: DateInputType;
        /** A pattern such as `yyyy-MM-dd HH:mm`. */
        pattern: string;
    };
