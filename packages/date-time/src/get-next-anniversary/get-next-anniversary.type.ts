import type { DateInputType } from "../types/date-input.type.js";
import type { AgeOptionsType } from "../get-age/get-age.type.js";

export type GetNextAnniversaryArgumentsType = AgeOptionsType & {
    /** The original date. */
    date: DateInputType;
    /**
     * Whether today's anniversary counts as the next one.
     *
     * @defaultValue `true`
     */
    includeToday?: boolean;
};
