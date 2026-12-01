import { resolveDateInput, resolveNow } from "../utils/date-input.util.js";
import { adjacentOccurrence } from "../utils/recurrence.util.js";
import type { GetNextRecurrenceOccurrenceArgumentsType } from "./get-next-recurrence-occurrence.type.js";

/**
 * Returns the next occurrence of a rule.
 *
 * @returns The occurrence, or `undefined` when the rule has none ahead.
 * @throws {@link RangeError} When `now` is not a real date.
 * @example
 * getNextRecurrenceOccurrence({
 *   rule: { start: new Date("2026-11-26T09:00:00Z"), frequency: "daily" },
 *   now: "2026-11-26T09:00:00Z",
 * })?.toISOString(); // "2026-11-27T09:00:00.000Z"
 */
export function getNextRecurrenceOccurrence({
    rule,
    now,
    includeNow = false,
}: GetNextRecurrenceOccurrenceArgumentsType): Date | undefined {
    const timeZone = rule.timeZone ?? "UTC";
    const reference =
        now === undefined
            ? resolveNow().getTime()
            : resolveDateInput({
                  functionName: "getNextRecurrenceOccurrence",
                  value: now,
                  argumentName: "now",
                  timeZone,
              }).getTime();

    return adjacentOccurrence({
        functionName: "getNextRecurrenceOccurrence",
        rule,
        now: reference,
        direction: 1,
        includeNow,
    });
}
