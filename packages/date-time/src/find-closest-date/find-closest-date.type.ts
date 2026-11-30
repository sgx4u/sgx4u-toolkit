import type { DateInputType } from "../types/date-input.type.js";

export type FindClosestDateArgumentsType = {
    /** The instant to approach. */
    target: DateInputType;
    /** The array is not reordered. */
    candidates: readonly DateInputType[];
};
