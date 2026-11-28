import { describeCronExpression } from "./describe-cron-expression/describe-cron-expression.js";
import type { DescribeCronExpressionArgumentsType } from "./describe-cron-expression/describe-cron-expression.type.js";
import { doesCronMatch } from "./does-cron-match/does-cron-match.js";
import type { DoesCronMatchArgumentsType } from "./does-cron-match/does-cron-match.type.js";
import { getNextCronRuns } from "./get-next-cron-runs/get-next-cron-runs.js";
import type { GetNextCronRunsArgumentsType } from "./get-next-cron-runs/get-next-cron-runs.type.js";
import { getPreviousCronRuns } from "./get-previous-cron-runs/get-previous-cron-runs.js";
import type { GetPreviousCronRunsArgumentsType } from "./get-previous-cron-runs/get-previous-cron-runs.type.js";
import { isValidCronExpression } from "./is-valid-cron-expression/is-valid-cron-expression.js";
import type { IsValidCronExpressionArgumentsType } from "./is-valid-cron-expression/is-valid-cron-expression.js";
import { parseCronExpression } from "./parse-cron-expression/parse-cron-expression.js";
import type { ParseCronExpressionArgumentsType } from "./parse-cron-expression/parse-cron-expression.type.js";
import type {
    DateTimeConfigType,
    WithConfigType,
} from "./types/date-time-config.type.js";
import {
    applyDateTimeConfig,
    freezeDateTimeConfig,
} from "./utils/config.util.js";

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

/**
 * Builds cron functions with the same config as `createDateTime`.
 *
 * @param config - Defaults for every call. Omit it to keep the built-in defaults.
 * @throws {@link TypeError} When a config field has the wrong type.
 * @throws {@link RangeError} When a zone, locale, weekday, or other setting is unusable.
 * @example
 * const cron = createCron({ timeZone: "UTC" });
 * cron.getNextCronRuns({ schedule: "0 9 * * *", now: "2026-11-26T08:00:00Z" });
 */
export function createCron<
    const Config extends DateTimeConfigType = DateTimeConfigType,
>(config?: Config): CronInstanceType<Config> {
    const frozen = freezeDateTimeConfig(config);
    return {
        describeCronExpression(describeCronExpressionArguments) {
            return describeCronExpression(
                applyDateTimeConfig({
                    config: frozen,
                    callArguments: describeCronExpressionArguments,
                }) as DescribeCronExpressionArgumentsType,
            );
        },
        doesCronMatch(doesCronMatchArguments) {
            return doesCronMatch(
                applyDateTimeConfig({
                    config: frozen,
                    callArguments: doesCronMatchArguments,
                }) as DoesCronMatchArgumentsType,
            );
        },
        getNextCronRuns(getNextCronRunsArguments) {
            return getNextCronRuns(
                applyDateTimeConfig({
                    config: frozen,
                    callArguments: getNextCronRunsArguments,
                }) as GetNextCronRunsArgumentsType,
            );
        },
        getPreviousCronRuns(getPreviousCronRunsArguments) {
            return getPreviousCronRuns(
                applyDateTimeConfig({
                    config: frozen,
                    callArguments: getPreviousCronRunsArguments,
                }) as GetPreviousCronRunsArgumentsType,
            );
        },
        isValidCronExpression(isValidCronExpressionArguments) {
            return isValidCronExpression(
                applyDateTimeConfig({
                    config: frozen,
                    callArguments: isValidCronExpressionArguments,
                }) as IsValidCronExpressionArgumentsType,
            );
        },
        parseCronExpression(parseCronExpressionArguments) {
            return parseCronExpression(
                applyDateTimeConfig({
                    config: frozen,
                    callArguments: parseCronExpressionArguments,
                }) as ParseCronExpressionArgumentsType,
            );
        },
    };
}
