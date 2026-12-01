import { parseCronExpression } from "../parse-cron-expression/parse-cron-expression.js";

import { typeError } from "../utils/error.util.js";
import type { IsValidCronExpressionArgumentsType } from "./is-valid-cron-expression.type.js";

/**
 * Reports whether text is a cron expression.
 *
 * @throws {@link TypeError} When `expression` is not a string.
 * @throws {@link RangeError} When `seconds` is not a known mode.
 * @example
 * isValidCronExpression({ expression: "@daily" }); // true
 */
export function isValidCronExpression({
    expression,
    seconds,
}: IsValidCronExpressionArgumentsType): boolean {
    if (typeof expression !== "string") {
        throw typeError({
            functionName: "isValidCronExpression",
            argumentName: "expression",
            requirement: "a string",
            value: expression,
        });
    }

    return (
        parseCronExpression({
            expression,
            ...(seconds !== undefined ? { seconds } : {}),
        }) !== undefined
    );
}
