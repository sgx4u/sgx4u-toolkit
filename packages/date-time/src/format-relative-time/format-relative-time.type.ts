import type { DateInputType } from "../types/date-input.type.js";
import type {
    LocaleOptionsType,
    NowOptionsType,
} from "../types/options.type.js";
import type { TimeUnitType } from "../types/time.type.js";

export type FormatRelativeTimeArgumentsType = NowOptionsType &
    LocaleOptionsType & {
        /** The date to describe. */
        date: DateInputType;
        /**
         * `"auto"` picks the unit from the elapsed time.
         *
         * @defaultValue `"auto"`
         */
        unit?: TimeUnitType | "auto";
        /** @defaultValue `"long"` */
        style?: "long" | "short" | "narrow";
        /**
         * `"auto"` allows words such as "yesterday".
         *
         * @defaultValue `"auto"`
         */
        numeric?: "always" | "auto";
    };
