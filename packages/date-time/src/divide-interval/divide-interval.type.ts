import type { IntervalType } from "../types/interval.type.js";

export type DivideIntervalArgumentsType = {
    interval: IntervalType;
    /** It must be a positive integer. */
    partCount: number;
};
