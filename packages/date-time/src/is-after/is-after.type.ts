import type { DateInputType } from "../types/date-input.type.js";

export type IsAfterArgumentsType = {
    /** The date to test. */
    date: DateInputType;
    /** The date to test against. */
    reference: DateInputType;
};
