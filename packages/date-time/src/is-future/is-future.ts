import { readDateInput, resolveNow } from "../utils/date-input.util.js";
import type { IsFutureArgumentsType } from "./is-future.type.js";

/**
 * Reports whether a date is strictly after now.
 *
 * Equal to `now` returns `false`. A value that is not a real date returns
 * `false`.
 *
 * @example
 * isFuture({ date: "2027-01-01T00:00:00Z", now: "2026-01-01T00:00:00Z" }); // true
 */
export function isFuture({ date, now }: IsFutureArgumentsType): boolean {
    const instant = readDateInput({ functionName: "isFuture", value: date });
    if (instant === undefined) return false;

    const reference =
        now === undefined
            ? resolveNow()
            : readDateInput({ functionName: "isFuture", value: now });
    if (reference === undefined) return false;

    return instant.getTime() > reference.getTime();
}
