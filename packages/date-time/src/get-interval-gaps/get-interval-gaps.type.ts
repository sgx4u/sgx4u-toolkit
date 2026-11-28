import type { IntervalType } from "../types/interval.type.js";

export type GetIntervalGapsArgumentsType = {
    intervals: readonly IntervalType[];
    within?: IntervalType;
};
