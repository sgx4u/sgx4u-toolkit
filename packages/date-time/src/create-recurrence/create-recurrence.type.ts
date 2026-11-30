import { describeRecurrenceRule } from "../describe-recurrence-rule/describe-recurrence-rule.js";
import { formatRecurrenceRule } from "../format-recurrence-rule/format-recurrence-rule.js";
import type { GetNextRecurrenceOccurrenceArgumentsType } from "../get-next-recurrence-occurrence/get-next-recurrence-occurrence.type.js";
import { getNextRecurrenceOccurrence } from "../get-next-recurrence-occurrence/get-next-recurrence-occurrence.js";
import { getPreviousRecurrenceOccurrence } from "../get-previous-recurrence-occurrence/get-previous-recurrence-occurrence.js";
import { isValidRecurrenceRule } from "../is-valid-recurrence-rule/is-valid-recurrence-rule.js";
import type { ListRecurrenceOccurrencesArgumentsType } from "../list-recurrence-occurrences/list-recurrence-occurrences.type.js";
import { listRecurrenceOccurrences } from "../list-recurrence-occurrences/list-recurrence-occurrences.js";
import { parseRecurrenceRule } from "../parse-recurrence-rule/parse-recurrence-rule.js";
import type {
    DateTimeConfigType,
    WithConfigType,
} from "../types/date-time-config.type.js";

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
        getPreviousRecurrenceOccurrenceArguments: WithConfigType<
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
