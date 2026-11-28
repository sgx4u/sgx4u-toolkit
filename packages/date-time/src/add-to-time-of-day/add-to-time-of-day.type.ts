import type { DurationType } from "../types/duration.type.js";
import type { TimeOfDayType } from "../types/time.type.js";

export type AddToTimeOfDayParamsType = {
    time: TimeOfDayType;
    /** Clock fields may be fractional in the smallest unit. */
    duration: DurationType;
};
