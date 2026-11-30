import type { DateInputType } from "../types/date-input.type.js";

export type IsFutureArgumentsType = {
    /** The date to test. */
    date: DateInputType;
    /** The instant to use instead of the current time. */
    now?: DateInputType;
};
