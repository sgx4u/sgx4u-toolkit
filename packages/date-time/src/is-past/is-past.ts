import { readDateInput, resolveNow } from "../utils/date-input.util.js";
import type { IsPastArgumentsType } from "./is-past.type.js";

/**
 * Reports whether a date is strictly before now.
 *
 * @example
 * isPast({ date: "2020-01-01T00:00:00Z", now: "2026-01-01T00:00:00Z" }); // true
 */
export function isPast({ date, now }: IsPastArgumentsType): boolean {
    const instant = readDateInput({ value: date });
    if (instant === undefined) return false;

    const reference =
        now === undefined ? resolveNow() : readDateInput({ value: now });
    if (reference === undefined) return false;

    return instant.getTime() < reference.getTime();
}
