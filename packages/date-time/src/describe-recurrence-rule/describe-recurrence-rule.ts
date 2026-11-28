import { WEEKDAY_NAMES } from "../constants/time.constant.js";
import type {
    RecurrenceFrequencyType,
    RecurrenceRuleType,
} from "../types/recurrence.type.js";

/**
 * Describes a recurrence rule in English.
 *
 * @example
 * describeRecurrenceRule({
 *   start: new Date("2026-11-26T09:00:00Z"),
 *   frequency: "weekly",
 *   interval: 2,
 *   byWeekday: [{ weekday: 1 }, { weekday: 5 }],
 * }); // "Every 2 weeks on Monday and Friday"
 */
export function describeRecurrenceRule(rule: RecurrenceRuleType): string {
    const interval = rule.interval ?? 1;
    const unit = getFrequencyUnit({ frequency: rule.frequency, interval });
    const days = rule.byWeekday
        ?.map((weekday) => WEEKDAY_NAMES[weekday.weekday - 1])
        .join(" and ");

    return days === undefined || days.length === 0
        ? `Every ${unit}`
        : `Every ${unit} on ${days}`;
}

function getFrequencyUnit({
    frequency,
    interval,
}: {
    frequency: RecurrenceFrequencyType;
    interval: number;
}): string {
    const name = frequency === "daily" ? "day" : frequency.slice(0, -2);
    return interval === 1 ? name : `${interval} ${name}s`;
}
