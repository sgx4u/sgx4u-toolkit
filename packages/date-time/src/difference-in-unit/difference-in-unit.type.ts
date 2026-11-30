import type { DateInputType } from "../types/date-input.type.js";
import type { TimeZoneOptionsType } from "../types/options.type.js";
import type { TimeUnitType } from "../types/time.type.js";

/** How a fractional unit count is resolved. */
export type RoundingModeType = "truncate" | "floor" | "ceil" | "round";

/** How fractional units are rounded. */
export type DifferenceInUnitOptionsType = TimeZoneOptionsType & {
    /**
     * How to treat a fractional unit count.
     *
     * @defaultValue `"truncate"`
     */
    rounding?: RoundingModeType;
};

export type DifferenceInUnitArgumentsType = DifferenceInUnitOptionsType & {
    /** The end instant. */
    later: DateInputType;
    /** The start instant. */
    earlier: DateInputType;
    /** The unit to count. */
    unit: TimeUnitType;
};
