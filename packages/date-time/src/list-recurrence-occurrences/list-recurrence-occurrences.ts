import { readInterval } from "../utils/interval.util.js";
import { assertInteger } from "../utils/assert.util.js";
import { rangeError } from "../utils/error.util.js";
import { occurrencesBetween } from "../utils/recurrence.util.js";
import type { ListRecurrenceOccurrencesArgumentsType } from "./list-recurrence-occurrences.type.js";

/**
 * Lists occurrences inside an interval.
 *
 * Occurrences are generated on the wall clock in the rule's time zone and
 * resolved with `disambiguation: "compatible"`. A day that does not exist,
 * such as 30 February, is skipped. A floating rule is evaluated in UTC. A
 * yearly rule with `byYearDay` expands those days of the year, including
 * negative values that count from the end. A day that does not exist in
 * that year, such as 366 in a common year, is skipped.
 *
 * @returns The occurrences, oldest first.
 * @throws {@link RangeError} When more than `limit` occurrences fall in the interval.
 * @example
 * listRecurrenceOccurrences({
 *   rule: { start: new Date("2026-11-26T09:00:00Z"), frequency: "daily", count: 2 },
 *   start: new Date("2026-11-26T00:00:00Z"),
 *   end: new Date("2026-11-30T00:00:00Z"),
 * }).length; // 2
 */
export function listRecurrenceOccurrences({
    rule,
    start,
    end,
    limit: limitInput,
}: ListRecurrenceOccurrencesArgumentsType): Date[] {
    const interval = readInterval({
        functionName: "listRecurrenceOccurrences",
        value: { start, end },
        argumentName: "interval",
    });
    const limit = assertInteger({
        functionName: "listRecurrenceOccurrences",
        value: limitInput ?? 1000,
        argumentName: "limit",
    });
    if (limit < 1) {
        throw rangeError({
            functionName: "listRecurrenceOccurrences",
            argumentName: "limit",
            requirement: "a positive integer",
            value: limit,
        });
    }

    return occurrencesBetween({
        functionName: "listRecurrenceOccurrences",
        rule,
        start: interval.start.getTime(),
        end: interval.end.getTime(),
        limit,
    });
}
