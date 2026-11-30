import type { DateInputType } from "../types/date-input.type.js";
import type {
    LocaleOptionsType,
    TimeZoneOptionsType,
} from "../types/options.type.js";

/** Locale styles passed through to `Intl.DateTimeFormat`. */
export type FormatDateWithStyleOptionsType = TimeZoneOptionsType &
    LocaleOptionsType & {
        /**
         * Used alone when `timeStyle` is omitted.
         *
         * @defaultValue `"medium"`
         */
        dateStyle?: "full" | "long" | "medium" | "short";
        /** Omit it to format the date only. */
        timeStyle?: "full" | "long" | "medium" | "short";
        /** An `Intl` calendar name, such as `"gregory"`. */
        calendar?: string;
        /** An `Intl` numbering system. */
        numberingSystem?: string;
        /** The hour cycle passed to `Intl`. */
        hourCycle?: "h11" | "h12" | "h23" | "h24";
    };

export type FormatDateWithStyleArgumentsType =
    FormatDateWithStyleOptionsType & {
        /** The instant to format. */
        date: DateInputType;
    };
