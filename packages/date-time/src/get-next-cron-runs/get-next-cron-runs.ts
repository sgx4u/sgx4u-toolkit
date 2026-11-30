import { parseCronExpression } from "../parse-cron-expression/parse-cron-expression.js";
import { assertIntegerInRange } from "../utils/assert.util.js";
import { readDateInput, resolveNow } from "../utils/date-input.util.js";
import { upcomingCronRuns } from "../utils/cron.util.js";
import { resolveTimeZone } from "../utils/time-zone.util.js";
import type { GetNextCronRunsArgumentsType } from "./get-next-cron-runs.type.js";

/**
 * Returns the next times a cron schedule fires.
 *
 * A wall time skipped by daylight saving does not run. A repeated wall
 * time runs once, at the earlier instant. A run at `now` is included. The
 * search stops at `endDate` and after 366 days.
 *
 * @returns The runs, oldest first. An expression that does not parse returns `[]`. Returns `undefined` when `now` or `endDate` is not usable.
 * @throws {@link RangeError} When `count` is not an integer from 1 through 1000.
 * @example
 * getNextCronRuns({
 *   schedule: "0 9 * * *",
 *   now: "2026-11-26T08:00:00Z",
 *   timeZone: "UTC",
 * })[0]?.toISOString(); // "2026-11-26T09:00:00.000Z"
 */
export function getNextCronRuns({
    schedule,
    count: requestedCount,
    now,
    endDate,
    timeZone,
}: GetNextCronRunsArgumentsType): Date[] | undefined {
    const parsed =
        typeof schedule === "string"
            ? parseCronExpression({ expression: schedule })
            : schedule;
    if (parsed === undefined) return [];

    const count = assertIntegerInRange({
        functionName: "getNextCronRuns",
        value: requestedCount ?? 1,
        argumentName: "count",
        minimum: 1,
        maximum: 1_000,
    });
    const zone = resolveTimeZone({ functionName: "getNextCronRuns", timeZone });
    const start =
        now === undefined
            ? resolveNow().getTime()
            : readDateInput({
                  functionName: "getNextCronRuns",
                  value: now,
                  timeZone: zone,
              })?.getTime();
    if (start === undefined) return undefined;

    const end =
        endDate === undefined
            ? undefined
            : readDateInput({
                  functionName: "getNextCronRuns",
                  value: endDate,
                  timeZone: zone,
              })?.getTime();
    if (endDate !== undefined && end === undefined) return undefined;

    return upcomingCronRuns({
        functionName: "getNextCronRuns",
        schedule: parsed,
        start,
        count,
        end,
        timeZone: zone,
    });
}
