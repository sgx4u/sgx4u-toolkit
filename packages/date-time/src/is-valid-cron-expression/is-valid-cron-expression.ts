import { parseCronExpression } from "../parse-cron-expression/parse-cron-expression.js";
import type { ParseCronExpressionArgumentsType } from "../parse-cron-expression/parse-cron-expression.type.js";
import { typeError } from "../utils/error.util.js";

export type IsValidCronExpressionArgumentsType = Omit<
    ParseCronExpressionArgumentsType,
    "expression"
> & {
    expression: string;
};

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
