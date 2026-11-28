import type { DateInputType } from "../types/date-input.type.js";
import type { DisambiguationOptionsType } from "../types/options.type.js";

export type ChangeTimeZoneKeepingWallTimeParamsType =
    DisambiguationOptionsType & {
        date: DateInputType;
        fromTimeZone: string;
        /** The zone that should show the same clock reading. */
        toTimeZone: string;
    };
