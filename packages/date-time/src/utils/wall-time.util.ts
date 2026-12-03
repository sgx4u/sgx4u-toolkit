import type { TimeOfDayType } from "../types/time.type.js";
import { instantFromWallTime, readDateParts } from "./time-zone.util.js";

/**
 * The instant at which a wall time on the civil day of `dayStart` is
 * reached.
 *
 * A repeated wall time resolves to its earlier instant. A wall time that a
 * daylight-saving gap skips resolves to the instant the gap ends, so a
 * window that starts or ends inside the gap starts or ends there and a
 * window that sits entirely inside the gap is empty.
 */
export function instantOfWallTimeOnDay({
    dayStart,
    time,
    timeZone,
    functionName,
}: {
    functionName: string;
    dayStart: number;
    time: TimeOfDayType;
    timeZone: string;
}): number {
    const parts = readDateParts({ epochMilliseconds: dayStart, timeZone });
    const wallTime = {
        year: parts.year,
        month: parts.month,
        day: parts.day,
        hour: time.hour,
        minute: time.minute,
        second: time.second,
        millisecond: time.millisecond,
    };
    const instant = instantFromWallTime({
        functionName: functionName,
        parts: wallTime,
        timeZone,
        disambiguation: "compatible",
    });
    const reached = readDateParts({ epochMilliseconds: instant, timeZone });
    if (reached.hour === time.hour && reached.minute === time.minute) {
        return instant;
    }

    const target = wallClockMilliseconds(wallTime);
    let low = instantFromWallTime({
        functionName: functionName,
        parts: wallTime,
        timeZone,
        disambiguation: "earlier",
    });
    let high = instant;
    while (high - low > 1) {
        const middle = Math.floor((low + high) / 2);
        if (
            wallClockMilliseconds(
                readDateParts({ epochMilliseconds: middle, timeZone }),
            ) >= target
        ) {
            high = middle;
        } else {
            low = middle;
        }
    }

    return high;
}

function wallClockMilliseconds(parts: {
    year: number;
    month: number;
    day: number;
    hour: number;
    minute: number;
    second: number;
    millisecond: number;
}): number {
    return Date.UTC(
        parts.year,
        parts.month - 1,
        parts.day,
        parts.hour,
        parts.minute,
        parts.second,
        parts.millisecond,
    );
}
