import type {
    NowOptionsType,
    TimeZoneOptionsType,
    WeekOptionsType,
} from "../types/options.type.js";
import type { TimeUnitType } from "../types/time.type.js";

export type GetMillisecondsUntilNextUnitArgumentsType = NowOptionsType &
    TimeZoneOptionsType &
    WeekOptionsType & {
        /** The boundary to wait for. */
        unit: TimeUnitType;
    };
