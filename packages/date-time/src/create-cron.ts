import { describeCronExpression } from "./describe-cron-expression/describe-cron-expression.js";
import type { DescribeCronExpressionParamsType } from "./describe-cron-expression/describe-cron-expression.type.js";
import { doesCronMatch } from "./does-cron-match/does-cron-match.js";
import type { DoesCronMatchParamsType } from "./does-cron-match/does-cron-match.type.js";
import { getNextCronRuns } from "./get-next-cron-runs/get-next-cron-runs.js";
import type { GetNextCronRunsParamsType } from "./get-next-cron-runs/get-next-cron-runs.type.js";
import { getPreviousCronRuns } from "./get-previous-cron-runs/get-previous-cron-runs.js";
import type { GetPreviousCronRunsParamsType } from "./get-previous-cron-runs/get-previous-cron-runs.type.js";
import { isValidCronExpression } from "./is-valid-cron-expression/is-valid-cron-expression.js";
import type { IsValidCronExpressionParamsType } from "./is-valid-cron-expression/is-valid-cron-expression.js";
import { parseCronExpression } from "./parse-cron-expression/parse-cron-expression.js";
import type { ParseCronExpressionParamsType } from "./parse-cron-expression/parse-cron-expression.type.js";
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
        params: WithConfigType<DescribeCronExpressionParamsType, Config>,
    ): ReturnType<typeof describeCronExpression>;
    doesCronMatch(
        params: WithConfigType<DoesCronMatchParamsType, Config>,
    ): ReturnType<typeof doesCronMatch>;
    getNextCronRuns(
        params: WithConfigType<GetNextCronRunsParamsType, Config>,
    ): ReturnType<typeof getNextCronRuns>;
    getPreviousCronRuns(
        params: WithConfigType<GetPreviousCronRunsParamsType, Config>,
    ): ReturnType<typeof getPreviousCronRuns>;
    isValidCronExpression(
        params: WithConfigType<IsValidCronExpressionParamsType, Config>,
    ): ReturnType<typeof isValidCronExpression>;
    parseCronExpression(
        params: WithConfigType<ParseCronExpressionParamsType, Config>,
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
        describeCronExpression(params) {
            return describeCronExpression(
                applyDateTimeConfig({
                    config: frozen,
                    params,
                }) as DescribeCronExpressionParamsType,
            );
        },
        doesCronMatch(params) {
            return doesCronMatch(
                applyDateTimeConfig({
                    config: frozen,
                    params,
                }) as DoesCronMatchParamsType,
            );
        },
        getNextCronRuns(params) {
            return getNextCronRuns(
                applyDateTimeConfig({
                    config: frozen,
                    params,
                }) as GetNextCronRunsParamsType,
            );
        },
        getPreviousCronRuns(params) {
            return getPreviousCronRuns(
                applyDateTimeConfig({
                    config: frozen,
                    params,
                }) as GetPreviousCronRunsParamsType,
            );
        },
        isValidCronExpression(params) {
            return isValidCronExpression(
                applyDateTimeConfig({
                    config: frozen,
                    params,
                }) as IsValidCronExpressionParamsType,
            );
        },
        parseCronExpression(params) {
            return parseCronExpression(
                applyDateTimeConfig({
                    config: frozen,
                    params,
                }) as ParseCronExpressionParamsType,
            );
        },
    };
}
