import { readDateInput } from "../utils/date-input.util.js";
import { formatRFC2822Text } from "../utils/rfc2822.util.js";
import { readDateParts, resolveTimeZone } from "../utils/time-zone.util.js";
import type { FormatRFC2822DateArgumentsType } from "./format-rfc2822-date.type.js";

const shortWeekdays = [
    "Mon",
    "Tue",
    "Wed",
    "Thu",
    "Fri",
    "Sat",
    "Sun",
] as const;

/**
 * Formats a date as an RFC 2822 date with a numeric offset.
 *
 * @returns `Thu, 26 Nov 2026 03:30:00 +0530`, or `undefined` when `date` is not usable.
 * @throws {@link RangeError} When the zone is unusable.
 * @example
 * formatRFC2822Date({
 *   date: "2026-11-25T22:00:00.000Z",
 *   timeZone: "Asia/Kolkata",
 * }); // "Thu, 26 Nov 2026 03:30:00 +0530"
 */
export function formatRFC2822Date({
    date,
    timeZone,
}: FormatRFC2822DateArgumentsType): string | undefined {
    const zone = resolveTimeZone({
        functionName: "formatRFC2822Date",
        timeZone,
    });
    const resolved = readDateInput({
        functionName: "formatRFC2822Date",
        value: date,
        timeZone: zone,
    });
    if (resolved === undefined) return undefined;

    const parts = readDateParts({
        epochMilliseconds: resolved.getTime(),
        timeZone: zone,
    });
    const weekday = shortWeekdays[parts.weekday - 1] as string;
    return formatRFC2822Text({
        weekday,
        day: parts.day,
        month: parts.month,
        year: parts.year,
        hour: parts.hour,
        minute: parts.minute,
        second: parts.second,
        offsetMinutes: parts.offsetMinutes,
    });
}
