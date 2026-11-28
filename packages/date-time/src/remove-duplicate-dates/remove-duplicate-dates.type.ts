import type { DateInputType } from "../types/date-input.type.js";
import type { TimeZoneOptionsType } from "../types/options.type.js";
import type { TimeUnitType } from "../types/time.type.js";

export type RemoveDuplicateDatesArgumentsType = TimeZoneOptionsType & {
    dates: readonly DateInputType[];
    /**
     * Dates that share this unit are duplicates. `"millisecond"` means the same instant.
     *
     * @defaultValue `"millisecond"`
     */
    unit?: TimeUnitType;
};
