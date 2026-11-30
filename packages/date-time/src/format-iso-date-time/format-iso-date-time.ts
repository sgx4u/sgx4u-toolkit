import { readDateInput } from "../utils/date-input.util.js";
import { rangeError } from "../utils/error.util.js";
import { formatCalendarText, formatOffsetText } from "../utils/iso.util.js";
import {
    parseFixedOffsetMinutes,
    readDateParts,
    resolveTimeZone,
} from "../utils/time-zone.util.js";
import type { FormatISODateTimeArgumentsType } from "./format-iso-date-time.type.js";

/**
 * Formats an instant as an ISO date-time with a numeric offset.
 *
 * The offset is `Z` only when `timeZone` is `"UTC"`. A fixed offset is
 * written as `±HH:mm`. `includeTimeZoneName` appends `[zone]` for an IANA
 * name only.
 *
 * @returns The ISO text, or `undefined` when `date` is not usable.
 * @throws {@link RangeError} When the zone or `precision` is invalid.
 * @example
 * formatISODateTime({
 *   date: "2026-11-25T22:00:00.000Z",
 *   timeZone: "Asia/Kolkata",
 *   precision: "minute",
 * }); // "2026-11-26T03:30+05:30"
 */
export function formatISODateTime({
    date,
    timeZone,
    precision = "millisecond",
    includeTimeZoneName,
}: FormatISODateTimeArgumentsType): string | undefined {
    if (
        precision !== "minute" &&
        precision !== "second" &&
        precision !== "millisecond"
    ) {
        throw rangeError({
            functionName: "formatISODateTime",
            argumentName: "precision",
            requirement: `"minute", "second", or "millisecond"`,
            value: precision,
        });
    }

    const zone = resolveTimeZone({
        functionName: "formatISODateTime",
        timeZone,
    });
    const resolved = readDateInput({
        functionName: "formatISODateTime",
        value: date,
        timeZone: zone,
    });
    if (resolved === undefined) return undefined;

    const parts = readDateParts({
        epochMilliseconds: resolved.getTime(),
        timeZone: zone,
    });
    let text = `${formatCalendarText({ year: parts.year, month: parts.month, day: parts.day })}T${pad(parts.hour)}:${pad(parts.minute)}`;
    if (precision !== "minute") {
        text += `:${pad(parts.second)}`;
    }

    if (precision === "millisecond") {
        text += `.${String(parts.millisecond).padStart(3, "0")}`;
    }
    text += formatOffsetText({
        offsetMinutes: parts.offsetMinutes,
        useZuluForZero: zone === "UTC",
    });
    if (
        includeTimeZoneName === true &&
        parseFixedOffsetMinutes(zone) === undefined
    ) {
        text += `[${zone}]`;
    }

    return text;
}

/**
 * @param value - A number from 0 through 59.
 * @returns Two digits.
 */
function pad(value: number): string {
    return String(value).padStart(2, "0");
}
