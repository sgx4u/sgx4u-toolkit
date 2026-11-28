import type { DateInputType } from "../types/date-input.type.js";

export type GetTimeZoneDifferenceArgumentsType = {
    firstTimeZone: string;
    secondTimeZone: string;
    /**
     * The instant at which the offsets are read.
     *
     * @defaultValue The current time.
     */
    at?: DateInputType;
};
