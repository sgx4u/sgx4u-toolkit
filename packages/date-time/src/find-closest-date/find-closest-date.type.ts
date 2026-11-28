import type { DateInputType } from "../types/date-input.type.js";

export type FindClosestDateArgumentsType = {
    target: DateInputType;
    /** The array is not reordered. */
    candidates: readonly DateInputType[];
};
