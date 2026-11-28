import type { DateInputType } from "../types/date-input.type.js";

export type FindClosestDateIndexArgumentsType = {
    target: DateInputType;
    candidates: readonly DateInputType[];
};
