import { parseCronExpression } from "../parse-cron-expression/parse-cron-expression.js";
import { assertIntegerInRange } from "../utils/assert.util.js";
import { readDateInput, resolveNow } from "../utils/date-input.util.js";
import { earlierCronRuns } from "../utils/cron.util.js";
import { resolveTimeZone } from "../utils/time-zone.util.js";
import type { GetPreviousCronRunsArgumentsType } from "./get-previous-cron-runs.type.js";

/**
 * Returns earlier times a cron schedule fired, newest first.
 *
 * @returns The runs. An expression that does not parse returns `[]`. Returns `undefined` when `now` or `startDate` is not usable.
 * @throws {@link RangeError} When `count` is not an integer from 1 through 1000.
 * @example
 * getPreviousCronRuns({
 *   schedule: "0 9 * * *",
 *   now: "2026-11-26T10:00:00Z",
 *   timeZone: "UTC",
 * })[0]?.toISOString(); // "2026-11-26T09:00:00.000Z"
 */
export function getPreviousCronRuns({
    schedule,
    count: requestedCount,
    now,
    startDate,
    timeZone,
}: GetPreviousCronRunsArgumentsType): Date[] | undefined {
    const parsed =
        typeof schedule === "string"
            ? parseCronExpression({ expression: schedule })
            : schedule;
    if (parsed === undefined) return [];

    const count = assertIntegerInRange({
        functionName: "getPreviousCronRuns",
        value: requestedCount ?? 1,
        argumentName: "count",
        minimum: 1,
        maximum: 1_000,
    });
    const zone = resolveTimeZone({
        functionName: "getPreviousCronRuns",
        timeZone,
    });
    const before =
        now === undefined
            ? resolveNow().getTime()
            : readDateInput({
                  functionName: "getPreviousCronRuns",
                  value: now,
                  timeZone: zone,
              })?.getTime();
    if (before === undefined) return undefined;

    const earliest =
        startDate === undefined
            ? undefined
            : readDateInput({
                  functionName: "getPreviousCronRuns",
                  value: startDate,
                  timeZone: zone,
              })?.getTime();
    if (startDate !== undefined && earliest === undefined) return undefined;

    return earlierCronRuns({
        functionName: "getPreviousCronRuns",
        schedule: parsed,
        before,
        count,
        timeZone: zone,
    }).filter((run) => earliest === undefined || run.getTime() > earliest);
}
