import { parseCronExpression } from "../parse-cron-expression/parse-cron-expression.js";
import { readDateInput } from "../utils/date-input.util.js";
import { cronMatches } from "../utils/cron.util.js";
import { resolveTimeZone } from "../utils/time-zone.util.js";
import type { DoesCronMatchArgumentsType } from "./does-cron-match.type.js";

/**
 * Reports whether a schedule fires at a date.
 *
 * When both the day of the month and the day of the week are restricted,
 * either field matching is enough. An expression that does not parse, or a
 * date that is not usable, returns `false`.
 *
 * @throws {@link RangeError} When `timeZone` is not a usable zone.
 * @example
 * doesCronMatch({
 *   schedule: "0 9 * * *",
 *   date: "2026-11-26T09:00:00Z",
 *   timeZone: "UTC",
 * }); // true
 */
export function doesCronMatch({
    schedule,
    date,
    timeZone,
}: DoesCronMatchArgumentsType): boolean {
    const parsed =
        typeof schedule === "string"
            ? parseCronExpression({ expression: schedule })
            : schedule;
    if (parsed === undefined) return false;

    const zone = resolveTimeZone({ functionName: "doesCronMatch", timeZone });
    const instant = readDateInput({
        functionName: "doesCronMatch",
        value: date,
        timeZone: zone,
    });
    if (instant === undefined) return false;

    return cronMatches({
        schedule: parsed,
        epochMilliseconds: instant.getTime(),
        timeZone: zone,
    });
}
