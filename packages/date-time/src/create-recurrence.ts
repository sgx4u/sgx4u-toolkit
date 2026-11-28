import { describeRecurrenceRule } from "./describe-recurrence-rule/describe-recurrence-rule.js";
import { formatRecurrenceRule } from "./format-recurrence-rule/format-recurrence-rule.js";
import type { GetNextRecurrenceOccurrenceArgumentsType } from "./get-next-recurrence-occurrence/get-next-recurrence-occurrence.type.js";
import { getNextRecurrenceOccurrence } from "./get-next-recurrence-occurrence/get-next-recurrence-occurrence.js";
import { getPreviousRecurrenceOccurrence } from "./get-previous-recurrence-occurrence/get-previous-recurrence-occurrence.js";
import { isValidRecurrenceRule } from "./is-valid-recurrence-rule/is-valid-recurrence-rule.js";
import type { ListRecurrenceOccurrencesArgumentsType } from "./list-recurrence-occurrences/list-recurrence-occurrences.type.js";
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
        getNextRecurrenceOccurrenceArguments: WithConfigType<
            GetNextRecurrenceOccurrenceArgumentsType,
            Config
        >,
    ): ReturnType<typeof getNextRecurrenceOccurrence>;
    getPreviousRecurrenceOccurrence(
        getNextRecurrenceOccurrenceArguments: WithConfigType<
            GetNextRecurrenceOccurrenceArgumentsType,
            Config
        >,
    ): ReturnType<typeof getPreviousRecurrenceOccurrence>;
    listRecurrenceOccurrences(
        listRecurrenceOccurrencesArguments: WithConfigType<
            ListRecurrenceOccurrencesArgumentsType,
            Config
        >,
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
        getNextRecurrenceOccurrence(getNextRecurrenceOccurrenceArguments) {
            return getNextRecurrenceOccurrence(
                applyDateTimeConfig({
                    config: frozen,
                    callArguments: getNextRecurrenceOccurrenceArguments,
                }) as GetNextRecurrenceOccurrenceArgumentsType,
            );
        },
        getPreviousRecurrenceOccurrence(
            getPreviousRecurrenceOccurrenceArguments,
        ) {
            return getPreviousRecurrenceOccurrence(
                applyDateTimeConfig({
                    config: frozen,
                    callArguments: getPreviousRecurrenceOccurrenceArguments,
                }) as GetNextRecurrenceOccurrenceArgumentsType,
            );
        },
        listRecurrenceOccurrences(listRecurrenceOccurrencesArguments) {
            return listRecurrenceOccurrences(
                applyDateTimeConfig({
                    config: frozen,
                    callArguments: listRecurrenceOccurrencesArguments,
                }) as ListRecurrenceOccurrencesArgumentsType,
            );
        },
    };
}
