import { describeRecurrenceRule } from "./describe-recurrence-rule/describe-recurrence-rule.js";
import { formatRecurrenceRule } from "./format-recurrence-rule/format-recurrence-rule.js";
import type { GetNextRecurrenceOccurrenceParamsType } from "./get-next-recurrence-occurrence/get-next-recurrence-occurrence.type.js";
import { getNextRecurrenceOccurrence } from "./get-next-recurrence-occurrence/get-next-recurrence-occurrence.js";
import { getPreviousRecurrenceOccurrence } from "./get-previous-recurrence-occurrence/get-previous-recurrence-occurrence.js";
import { isValidRecurrenceRule } from "./is-valid-recurrence-rule/is-valid-recurrence-rule.js";
import type { ListRecurrenceOccurrencesParamsType } from "./list-recurrence-occurrences/list-recurrence-occurrences.type.js";
import { listRecurrenceOccurrences } from "./list-recurrence-occurrences/list-recurrence-occurrences.js";
import { parseRecurrenceRule } from "./parse-recurrence-rule/parse-recurrence-rule.js";
import type {
    DateTimeConfigType,
    WithConfigType,
} from "./types/date-time-config.type.js";
import {
    applyDateTimeConfig,
    freezeDateTimeConfig,
} from "./utils/config.util.js";

/** Recurrence functions with one config's defaults already applied. */
export type RecurrenceInstanceType<Config extends DateTimeConfigType> = {
    describeRecurrenceRule: typeof describeRecurrenceRule;
    formatRecurrenceRule: typeof formatRecurrenceRule;
    isValidRecurrenceRule: typeof isValidRecurrenceRule;
    parseRecurrenceRule: typeof parseRecurrenceRule;
    getNextRecurrenceOccurrence(
        params: WithConfigType<GetNextRecurrenceOccurrenceParamsType, Config>,
    ): ReturnType<typeof getNextRecurrenceOccurrence>;
    getPreviousRecurrenceOccurrence(
        params: WithConfigType<GetNextRecurrenceOccurrenceParamsType, Config>,
    ): ReturnType<typeof getPreviousRecurrenceOccurrence>;
    listRecurrenceOccurrences(
        params: WithConfigType<ListRecurrenceOccurrencesParamsType, Config>,
    ): ReturnType<typeof listRecurrenceOccurrences>;
};

/**
 * Builds recurrence functions with the same config as `createDateTime`.
 *
 * @param config - Defaults for every call. Omit it to keep the built-in defaults.
 * @throws {@link TypeError} When a config field has the wrong type.
 * @throws {@link RangeError} When a zone, locale, weekday, or other setting is unusable.
 * @example
 * const recurrence = createRecurrence({ timeZone: "UTC" });
 */
export function createRecurrence<
    const Config extends DateTimeConfigType = DateTimeConfigType,
>(config?: Config): RecurrenceInstanceType<Config> {
    const frozen = freezeDateTimeConfig(config);
    return {
        describeRecurrenceRule,
        formatRecurrenceRule,
        isValidRecurrenceRule,
        parseRecurrenceRule,
        getNextRecurrenceOccurrence(params) {
            return getNextRecurrenceOccurrence(
                applyDateTimeConfig({
                    config: frozen,
                    params,
                }) as GetNextRecurrenceOccurrenceParamsType,
            );
        },
        getPreviousRecurrenceOccurrence(params) {
            return getPreviousRecurrenceOccurrence(
                applyDateTimeConfig({
                    config: frozen,
                    params,
                }) as GetNextRecurrenceOccurrenceParamsType,
            );
        },
        listRecurrenceOccurrences(params) {
            return listRecurrenceOccurrences(
                applyDateTimeConfig({
                    config: frozen,
                    params,
                }) as ListRecurrenceOccurrencesParamsType,
            );
        },
    };
}
