import type { DateInputType } from "../types/date-input.type.js";

export type CreateIntervalArgumentsType = {
    /** The first instant, included. */
    start: DateInputType;
    /** The instant where the interval stops, excluded. */
    end: DateInputType;
};
