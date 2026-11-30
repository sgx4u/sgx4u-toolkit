import type { DateInputType } from "../types/date-input.type.js";
import type { TimeZoneOptionsType } from "../types/options.type.js";
import type { TimeUnitType } from "../types/time.type.js";

/** Which units a difference is broken into. */
export type DifferenceAsDurationOptionsType = TimeZoneOptionsType & {
    /** @defaultValue `"year"` */
    largestUnit?: TimeUnitType;
    /**
     * A clock unit may be fractional so the duration adds back exactly.
     *
     * @defaultValue `"millisecond"`
     */
    smallestUnit?: TimeUnitType;
};

export type DifferenceAsDurationArgumentsType =
    DifferenceAsDurationOptionsType & {
        /** The end instant. */
        later: DateInputType;
        /** The start instant. */
        earlier: DateInputType;
    };
