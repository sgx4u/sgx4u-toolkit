import { addDurationToInstant } from "../utils/arithmetic.util.js";
import { readDateInput } from "../utils/date-input.util.js";
import { readDuration } from "../utils/duration.util.js";
import { rangeError } from "../utils/error.util.js";
import {
    resolveDisambiguation,
    resolveTimeZone,
} from "../utils/time-zone.util.js";
import type { AddDurationArgumentsType } from "./add-duration.type.js";

/**
 * Adds a duration to a date.
 *
 * Years and months move the wall clock together, then weeks and days.
 * January 31 plus one month is February 28 or 29. Hours and smaller units
 * are elapsed time, so 24 hours and one day differ across a daylight-saving
 * change. The input date is not mutated.
 *
 * @returns A new `Date`, or `undefined` when `date` or `duration` is not usable.
 * @throws {@link RangeError} When `timeZone` is not a usable zone, `disambiguation` or `overflow` is not a known mode, the day does not exist and `overflow` is `"reject"`, or `"reject"` hits a gap or overlap.
 * @example
 * addDuration({ date: "2026-01-31T00:00:00Z", duration: { months: 1 }, timeZone: "UTC" })?.toISOString();
 */
export function addDuration({
    date,
    duration,
    timeZone,
    disambiguation,
    overflow = "constrain",
}: AddDurationArgumentsType): Date | undefined {
    const checked = readDuration(duration);
    if (checked === undefined) return undefined;

    if (overflow !== "constrain" && overflow !== "reject") {
        throw rangeError({
            functionName: "addDuration",
            argumentName: "overflow",
            requirement: `"constrain" or "reject"`,
            value: overflow,
        });
    }

    const zone = resolveTimeZone({ functionName: "addDuration", timeZone });
    const resolved = readDateInput({
        functionName: "addDuration",
        value: date,
        timeZone: zone,
    });
    if (resolved === undefined) return undefined;

    return new Date(
        addDurationToInstant({
            functionName: "addDuration",
            epochMilliseconds: resolved.getTime(),
            duration: checked,
            timeZone: zone,
            disambiguation: resolveDisambiguation({
                value: disambiguation,
                functionName: "addDuration",
            }),
            overflow,
        }),
    );
}
