import type { IntervalType } from "../types/interval.type.js";
import type { TimeZoneOptionsType } from "../types/options.type.js";
import type { TimeUnitType } from "../types/time.type.js";

export type GetIntervalDurationArgumentsType = TimeZoneOptionsType & {
    /** The half-open interval. */
    interval: IntervalType;
    /** @defaultValue `"day"` */
    largestUnit?: TimeUnitType;
};
