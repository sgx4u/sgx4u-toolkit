import type { IntervalType } from "../types/interval.type.js";

export type GetIntervalGapsArgumentsType = {
    /** The covered intervals. */
    intervals: readonly IntervalType[];
    /** An optional window to measure inside. */
    within?: IntervalType;
};
