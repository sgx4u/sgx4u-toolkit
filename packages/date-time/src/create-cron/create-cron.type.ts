import { describeCronExpression } from "../describe-cron-expression/describe-cron-expression.js";
import type { DescribeCronExpressionArgumentsType } from "../describe-cron-expression/describe-cron-expression.type.js";
import { doesCronMatch } from "../does-cron-match/does-cron-match.js";
import type { DoesCronMatchArgumentsType } from "../does-cron-match/does-cron-match.type.js";
import { getNextCronRuns } from "../get-next-cron-runs/get-next-cron-runs.js";
import type { GetNextCronRunsArgumentsType } from "../get-next-cron-runs/get-next-cron-runs.type.js";
import { getPreviousCronRuns } from "../get-previous-cron-runs/get-previous-cron-runs.js";
import type { GetPreviousCronRunsArgumentsType } from "../get-previous-cron-runs/get-previous-cron-runs.type.js";
import { isValidCronExpression } from "../is-valid-cron-expression/is-valid-cron-expression.js";
import type { IsValidCronExpressionArgumentsType } from "../is-valid-cron-expression/is-valid-cron-expression.type.js";
import { parseCronExpression } from "../parse-cron-expression/parse-cron-expression.js";
import type { ParseCronExpressionArgumentsType } from "../parse-cron-expression/parse-cron-expression.type.js";
import type {
    DateTimeConfigType,
    WithConfigType,
} from "../types/date-time-config.type.js";

/** Cron functions with one config's defaults already applied. */
export type CronInstanceType<Config extends DateTimeConfigType> = {
    describeCronExpression(
        describeCronExpressionArguments: WithConfigType<
            DescribeCronExpressionArgumentsType,
            Config
        >,
    ): ReturnType<typeof describeCronExpression>;
    doesCronMatch(
        doesCronMatchArguments: WithConfigType<
            DoesCronMatchArgumentsType,
            Config
        >,
    ): ReturnType<typeof doesCronMatch>;
    getNextCronRuns(
        getNextCronRunsArguments: WithConfigType<
            GetNextCronRunsArgumentsType,
            Config
        >,
    ): ReturnType<typeof getNextCronRuns>;
    getPreviousCronRuns(
        getPreviousCronRunsArguments: WithConfigType<
            GetPreviousCronRunsArgumentsType,
            Config
        >,
    ): ReturnType<typeof getPreviousCronRuns>;
    isValidCronExpression(
        isValidCronExpressionArguments: WithConfigType<
            IsValidCronExpressionArgumentsType,
            Config
        >,
    ): ReturnType<typeof isValidCronExpression>;
    parseCronExpression(
        parseCronExpressionArguments: WithConfigType<
            ParseCronExpressionArgumentsType,
            Config
        >,
    ): ReturnType<typeof parseCronExpression>;
};
