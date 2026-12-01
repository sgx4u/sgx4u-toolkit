import type { RecurrenceRuleType } from "../types/recurrence.type.js";
import { typeError } from "../utils/error.util.js";
import { parseRecurrenceText } from "../utils/recurrence.util.js";

/**
 * Parses an RFC 5545 recurrence.
 *
 * The text may contain `DTSTART` with `TZID` or `Z`, an `RRULE`, and
 * `RDATE` and `EXDATE` lines. `RSCALE` and `SKIP` are not supported.
 * A floating start is evaluated in UTC.
 *
 * @returns The rule, or `undefined` when the text is not supported.
 * @throws {@link TypeError} When `value` is not a string.
 * @example
 * parseRecurrenceRule("DTSTART:20261126T090000Z\nRRULE:FREQ=DAILY")?.frequency; // "daily"
 */
export function parseRecurrenceRule(
    value: string,
): RecurrenceRuleType | undefined {
    if (typeof value !== "string") {
        throw typeError({
            functionName: "parseRecurrenceRule",
            argumentName: "value",
            requirement: "a string",
            value,
        });
    }

    return parseRecurrenceText({ value, functionName: "parseRecurrenceRule" });
}
