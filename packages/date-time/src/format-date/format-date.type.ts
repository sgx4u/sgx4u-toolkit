import type { DateInputType } from "../types/date-input.type.js";
import type {
    LocaleOptionsType,
    TimeZoneOptionsType,
} from "../types/options.type.js";

export type FormatDateArgumentsType = TimeZoneOptionsType &
    LocaleOptionsType & {
        date: DateInputType;
        /** A pattern such as `yyyy-MM-dd HH:mm`. */
        pattern: string;
    };
