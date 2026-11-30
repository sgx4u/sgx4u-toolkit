import type { ParseCronExpressionArgumentsType } from "../parse-cron-expression/parse-cron-expression.type.js";

export type IsValidCronExpressionArgumentsType = Omit<
    ParseCronExpressionArgumentsType,
    "expression"
> & {
    /** The cron text. */
    expression: string;
};
