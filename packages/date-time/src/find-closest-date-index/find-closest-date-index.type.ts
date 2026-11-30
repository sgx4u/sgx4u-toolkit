import type { DateInputType } from "../types/date-input.type.js";

export type FindClosestDateIndexArgumentsType = {
    /** The instant to approach. */
    target: DateInputType;
    /** The dates to search. */
    candidates: readonly DateInputType[];
};
