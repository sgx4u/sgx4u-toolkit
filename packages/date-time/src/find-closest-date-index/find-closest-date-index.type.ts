import type { DateInputType } from "../types/date-input.type.js";

export type FindClosestDateIndexParamsType = {
    target: DateInputType;
    candidates: readonly DateInputType[];
};
