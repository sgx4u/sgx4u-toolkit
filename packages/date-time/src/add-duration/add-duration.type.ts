import type { DateInputType } from "../types/date-input.type.js";
import type { DurationType } from "../types/duration.type.js";
import type {
    DisambiguationOptionsType,
    OverflowType,
    TimeZoneOptionsType,
} from "../types/options.type.js";

/** How calendar addition resolves a missing day and a daylight-saving gap. */
export type AddDurationOptionsType = TimeZoneOptionsType &
    DisambiguationOptionsType & {
        /**
         * What to do when the day does not exist in the target month.
         *
         * @defaultValue `"constrain"`
         */
        overflow?: OverflowType;
    };

export type AddDurationArgumentsType = AddDurationOptionsType & {
    /** The starting instant. */
    date: DateInputType;
    /** Every field must share one sign. */
    duration: DurationType;
};
