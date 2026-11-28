import type { DateInputType } from "../types/date-input.type.js";
import { readDateInput, resolveNow } from "../utils/date-input.util.js";

export type IsFutureArgumentsType = {
    date: DateInputType;
    /** The instant to use instead of the current time. */
    now?: DateInputType;
};

/**
 * Reports whether a date is strictly after now.
 *
 * @example
 * isFuture({ date: "2027-01-01T00:00:00Z", now: "2026-01-01T00:00:00Z" }); // true
 */
export function isFuture({ date, now }: IsFutureArgumentsType): boolean {
    const instant = readDateInput({ value: date });
    if (instant === undefined) return false;

    const reference =
        now === undefined
            ? resolveNow({ now: undefined })
            : readDateInput({ value: now });
    if (reference === undefined) return false;

    return instant.getTime() > reference.getTime();
}
