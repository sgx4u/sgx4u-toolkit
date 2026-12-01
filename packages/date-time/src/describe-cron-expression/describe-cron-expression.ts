import { parseCronExpression } from "../parse-cron-expression/parse-cron-expression.js";
import { describeCronSchedule } from "../utils/cron.util.js";
import { rangeError } from "../utils/error.util.js";
import type { DescribeCronExpressionArgumentsType } from "./describe-cron-expression.type.js";

/**
 * Describes a cron expression in English.
 *
 * @returns Text such as `At 09:00 AM, Monday through Friday`. An expression that does not parse returns an empty string.
 * @throws {@link RangeError} When `hourCycle` is unknown.
 * @example
 * describeCronExpression({ schedule: "0 9 * * 1-5" }); // "At 09:00 AM, Monday through Friday"
 */
export function describeCronExpression({
    schedule,
    hourCycle = "h12",
}: DescribeCronExpressionArgumentsType): string {
    if (hourCycle !== "h12" && hourCycle !== "h23") {
        throw rangeError({
            functionName: "describeCronExpression",
            argumentName: "hourCycle",
            requirement: `"h12" or "h23"`,
            value: hourCycle,
        });
    }

    const parsed =
        typeof schedule === "string"
            ? parseCronExpression({ expression: schedule })
            : schedule;
    if (parsed === undefined) return "";

    return describeCronSchedule({ schedule: parsed, hourCycle });
}
