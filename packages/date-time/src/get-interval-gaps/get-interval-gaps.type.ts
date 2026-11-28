import type { IntervalType } from "../types/interval.type.js";

export type GetIntervalGapsParamsType = {
    intervals: readonly IntervalType[];
    within?: IntervalType;
};
