import type { DateInputType } from "../types/date-input.type.js";
import type { TimeZoneOptionsType } from "../types/options.type.js";
import type { CronScheduleType } from "../types/cron.type.js";

export type DoesCronMatchArgumentsType = TimeZoneOptionsType & {
    /** A cron expression or a parsed schedule. */
    schedule: string | CronScheduleType;
    /** The instant to test. */
    date: DateInputType;
};
