import type { IntervalType } from "../types/interval.type.js";

export type DivideIntervalArgumentsType = {
    /** The interval to divide. */
    interval: IntervalType;
    /** It must be a positive integer. */
    partCount: number;
};
