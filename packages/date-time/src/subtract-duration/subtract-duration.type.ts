import type { DateInputType } from "../types/date-input.type.js";
import type { DurationType } from "../types/duration.type.js";
import type {
    DisambiguationOptionsType,
    OverflowType,
    TimeZoneOptionsType,
} from "../types/options.type.js";

/** Options for {@link subtractDuration}. */
export type SubtractDurationOptionsType = TimeZoneOptionsType &
    DisambiguationOptionsType & {
        /**
         * What to do when the day does not exist in the target month.
         *
         * @defaultValue `"constrain"`
         */
        overflow?: OverflowType;
    };

export type SubtractDurationArgumentsType = SubtractDurationOptionsType & {
    /** The starting instant. */
    date: DateInputType;
    /** The length to subtract. */
    duration: DurationType;
};
