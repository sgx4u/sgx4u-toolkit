import type { DateInputType } from "../types/date-input.type.js";
import type { DurationType } from "../types/duration.type.js";

export type IsWithinNextArgumentsType = {
    /** The date to test. */
    date: DateInputType;
    /** It must not be negative. */
    duration: DurationType;
    /** The instant to use instead of the current time. */
    now?: DateInputType;
    /** Zone used when calendar units move the window. */
    timeZone?: string;
};
