import type { DateInputType } from "../types/date-input.type.js";
import type {
    TimeZoneOptionsType,
    WeekOptionsType,
} from "../types/options.type.js";
import type { TimeUnitType } from "../types/time.type.js";

export type StartOfUnitArgumentsType = TimeZoneOptionsType &
    WeekOptionsType & {
        /** The instant to align. */
        date: DateInputType;
        /** A time unit, or `"decade"`. */
        unit: TimeUnitType | "decade";
    };
