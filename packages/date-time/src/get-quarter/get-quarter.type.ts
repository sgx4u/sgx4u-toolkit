import type { DateInputType } from "../types/date-input.type.js";

export type GetQuarterArgumentsType = {
    /** The date to read. */
    date: DateInputType;
    /** Zone used to read the calendar month. */
    timeZone?: string;
};
