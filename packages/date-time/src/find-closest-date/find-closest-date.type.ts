import type { DateInputType } from "../types/date-input.type.js";

export type FindClosestDateParamsType = {
    target: DateInputType;
    /** The array is not reordered. */
    candidates: readonly DateInputType[];
};
