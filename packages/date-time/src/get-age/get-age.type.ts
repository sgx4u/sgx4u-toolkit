import type { DateInputType } from "../types/date-input.type.js";
import type {
    NowOptionsType,
    TimeZoneOptionsType,
} from "../types/options.type.js";

/** Where a February 29 anniversary falls in a common year. */
export type LeapDayBirthdayType = "february-28" | "march-1";

export type GetAgeArgumentsType = NowOptionsType &
    TimeZoneOptionsType & {
        /** The start of the age. */
        birthDate: DateInputType;
        /**
         * Where a February 29 birthday is reached in a common year.
         *
         * @defaultValue `"march-1"`
         */
        leapDayBirthdayInCommonYears?: LeapDayBirthdayType;
    };

/** Options for an age or anniversary without the birth date field. */
export type AgeOptionsType = Omit<GetAgeArgumentsType, "birthDate">;
