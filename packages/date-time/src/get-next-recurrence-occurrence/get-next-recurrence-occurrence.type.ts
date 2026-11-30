import type { NowOptionsType } from "../types/options.type.js";
import type { RecurrenceRuleType } from "../types/recurrence.type.js";

export type GetNextRecurrenceOccurrenceArgumentsType = NowOptionsType & {
    /** The recurrence rule. */
    rule: RecurrenceRuleType;
    /**
     * Whether an occurrence exactly at `now` counts.
     *
     * @defaultValue `false`
     */
    includeNow?: boolean;
};
