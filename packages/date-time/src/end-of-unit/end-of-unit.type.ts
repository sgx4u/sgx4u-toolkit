import type { DateInputType } from "../types/date-input.type.js";
import type {
    TimeZoneOptionsType,
    WeekOptionsType,
} from "../types/options.type.js";
import type { TimeUnitType } from "../types/time.type.js";

export type EndOfUnitArgumentsType = TimeZoneOptionsType &
    WeekOptionsType & {
        date: DateInputType;
        /** A time unit, or `"decade"`. */
        unit: TimeUnitType | "decade";
    };
