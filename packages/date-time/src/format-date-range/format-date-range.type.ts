import type { DateInputType } from "../types/date-input.type.js";
import type { FormatDateWithStyleOptionsType } from "../format-date-with-style/format-date-with-style.type.js";

export type FormatDateRangeArgumentsType = FormatDateWithStyleOptionsType & {
    /** The first instant. */
    start: DateInputType;
    /** It must not be before `start`. */
    end: DateInputType;
};
