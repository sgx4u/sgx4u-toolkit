import { readDateInput } from "../utils/date-input.util.js";
import { resolveTimeZone } from "../utils/time-zone.util.js";
import type { ToDateArgumentsType } from "./to-date.type.js";

/**
 * Returns a new `Date` for `date`.
 *
 * A `Date` or a millisecond timestamp is that instant. A `YYYY-MM-DD`
 * string is midnight at the start of that day in `timeZone`, or
 * in the system zone when the option is omitted. A date-time string with
 * an offset is that exact instant. The input is never mutated, and the
 * result is always a new object.
 *
 * @returns A new `Date`, or `undefined` when `date` is not a real date.
 * @throws {@link RangeError} When `timeZone` is not a usable zone.
 * @example
 * toDate({ date: "2026-11-26", timeZone: "Asia/Kolkata" })?.toISOString(); // "2026-11-25T18:30:00.000Z"
 */
export function toDate({
    date,
    timeZone,
}: ToDateArgumentsType): Date | undefined {
    const zone = resolveTimeZone({ functionName: "toDate", timeZone });
    const resolved = readDateInput({
        functionName: "toDate",
        value: date,
        timeZone: zone,
    });
    if (resolved === undefined) return undefined;

    return new Date(resolved.getTime());
}
