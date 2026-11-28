import type {
    NowOptionsType,
    TimeZoneOptionsType,
    WeekOptionsType,
} from "../types/options.type.js";
import type { TimeUnitType } from "../types/time.type.js";
import { endOfInstant } from "../utils/arithmetic.util.js";
import { readDateInput, resolveNow } from "../utils/date-input.util.js";
import {
    resolveTimeZone,
    resolveWeekStartsOn,
} from "../utils/time-zone.util.js";
import { assertTimeUnit } from "../utils/unit.util.js";

export type GetMillisecondsUntilNextUnitArgumentsType = NowOptionsType &
    TimeZoneOptionsType &
    WeekOptionsType & {
        unit: TimeUnitType;
    };

/**
 * Returns the delay until the next unit boundary.
 *
 * The result is in `(0, unit length]`. At an exact boundary it is the
 * full length of the following unit, never zero, so a timer can schedule
 * the next aligned wake-up.
 *
 * @returns Milliseconds until that boundary, or `undefined` when `now` is not usable.
 * @throws {@link RangeError} When `unit` is not a time unit or `timeZone` is not usable.
 * @example
 * getMillisecondsUntilNextUnit({
 *   unit: "hour",
 *   now: "2026-01-01T00:00:00Z",
 *   timeZone: "UTC",
 * }); // 3600000
 */
export function getMillisecondsUntilNextUnit({
    unit,
    now,
    timeZone,
    weekStartsOn,
}: GetMillisecondsUntilNextUnitArgumentsType): number | undefined {
    const zone = resolveTimeZone({ timeZone });
    const reference =
        now === undefined
            ? resolveNow({ now: undefined, timeZone: zone })
            : readDateInput({ value: now, timeZone: zone });
    if (reference === undefined) return undefined;

    const current = reference.getTime();
    const nextBoundary =
        endOfInstant({
            epochMilliseconds: current,
            unit: assertTimeUnit({ value: unit }),
            timeZone: zone,
            weekStartsOn: resolveWeekStartsOn(weekStartsOn),
        }) + 1;
    return nextBoundary - current;
}
