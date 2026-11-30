import type { DateInputType } from "../types/date-input.type.js";
import type { DatePartsInputType } from "../types/time.type.js";
import type {
    DisambiguationOptionsType,
    OverflowType,
    TimeZoneOptionsType,
} from "../types/options.type.js";

export type SetDatePartsArgumentsType = TimeZoneOptionsType &
    DisambiguationOptionsType & {
        /** The starting instant. */
        date: DateInputType;
        /** The fields to replace. */
        parts: Partial<DatePartsInputType>;
        /**
         * What to do when the day does not exist in the resulting month.
         *
         * @defaultValue `"constrain"`
         */
        overflow?: OverflowType;
    };
