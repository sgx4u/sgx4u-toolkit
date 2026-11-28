import type { DurationType } from "../types/duration.type.js";
import type { DateInputType } from "../types/date-input.type.js";
import type {
    TimeZoneOptionsType,
    WeekOptionsType,
} from "../types/options.type.js";
import type { TimeUnitType } from "../types/time.type.js";

/** How dates are stepped through an interval. */
export type ListDatesInIntervalOptionsType = TimeZoneOptionsType &
    WeekOptionsType & {
        /** @defaultValue `{ days: 1 }` */
        step?: DurationType;
        /**
         * When set, the first date is the first start of this unit at or after
         * the interval start.
         */
        alignToUnit?: TimeUnitType;
    };

export type ListDatesInIntervalArgumentsType =
    ListDatesInIntervalOptionsType & {
        /** The inclusive start of the half-open interval. */
        start: DateInputType;
        /** The exclusive end of the half-open interval. */
        end: DateInputType;
    };
