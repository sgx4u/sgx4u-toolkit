import type { IntervalType } from "../types/interval.type.js";

export type MergeIntervalsParamsType = {
    intervals: readonly IntervalType[];
    /**
     * Whether `[a, b)` and `[b, c)` become one interval.
     *
     * @defaultValue `true`
     */
    mergeTouching?: boolean;
};
