import type { CronScheduleType } from "../types/cron.type.js";
import { rangeError, typeError } from "../utils/error.util.js";
import { parseCronText } from "../utils/cron.util.js";
import type { ParseCronExpressionArgumentsType } from "./parse-cron-expression.type.js";

/**
 * Parses a cron expression.
 *
 * Five fields are minute, hour, day of month, month, and day of week.
 * A sixth leading field is seconds. `?`, lists, ranges, steps, month and
 * weekday names, `L`, `L-n`, `W`, `LW`, `#`, and `nL` are accepted.
 * `@yearly`, `@annually`, `@monthly`, `@weekly`, `@daily`, `@midnight`,
 * and `@hourly` are nicknames. `@reboot` does not parse.
 *
 * @returns The schedule, or `undefined` when the text is not a cron expression.
 * @throws {@link TypeError} When `expression` is not a string.
 * @throws {@link RangeError} When `seconds` is not a known mode.
 * @example
 * parseCronExpression({ expression: "0 9 * * 1-5" })?.hours; // [9]
 */
export function parseCronExpression({
    expression,
    seconds = "optional",
}: ParseCronExpressionArgumentsType): CronScheduleType | undefined {
    if (typeof expression !== "string") {
        throw typeError({
            functionName: "parseCronExpression",
            argumentName: "expression",
            requirement: "a string",
            value: expression,
        });
    }

    if (
        seconds !== "optional" &&
        seconds !== "required" &&
        seconds !== "none"
    ) {
        throw rangeError({
            functionName: "parseCronExpression",
            argumentName: "seconds",
            requirement: `"optional", "required", or "none"`,
            value: seconds,
        });
    }

    return parseCronText({ expression, seconds });
}
