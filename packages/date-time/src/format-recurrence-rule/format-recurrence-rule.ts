import type { RecurrenceRuleType } from "../types/recurrence.type.js";
import { formatRecurrenceText } from "../utils/recurrence.util.js";

/**
 * Writes a recurrence rule as RFC 5545 text.
 *
 * @example
 * formatRecurrenceRule({ start: new Date("2026-11-26T09:00:00Z"), frequency: "daily" }).includes("FREQ=DAILY"); // true
 */
export function formatRecurrenceRule(rule: RecurrenceRuleType): string {
    return formatRecurrenceText(rule);
}
