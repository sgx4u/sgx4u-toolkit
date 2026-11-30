import type { DateInputType } from "../types/date-input.type.js";
import type { RecurrenceRuleType } from "../types/recurrence.type.js";

export type ListRecurrenceOccurrencesArgumentsType = {
    /** The recurrence rule. */
    rule: RecurrenceRuleType;
    /** The inclusive start of the half-open search window. */
    start: DateInputType;
    /** The exclusive end of the half-open search window. */
    end: DateInputType;
    /**
     * The most occurrences that may be returned.
     *
     * @defaultValue `1000`
     */
    limit?: number;
};
