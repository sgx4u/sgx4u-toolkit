import { findDatesInText } from "../find-dates-in-text/find-dates-in-text.js";
import type { FindDatesInTextArgumentsType } from "../find-dates-in-text/find-dates-in-text.type.js";
import { parseNaturalDate } from "../parse-natural-date/parse-natural-date.js";
import type { ParseNaturalDateArgumentsType } from "../parse-natural-date/parse-natural-date.type.js";
import { parseNaturalDateRange } from "../parse-natural-date-range/parse-natural-date-range.js";
import type { ParseNaturalDateRangeArgumentsType } from "../parse-natural-date-range/parse-natural-date-range.type.js";
import type {
    DateTimeConfigType,
    WithConfigType,
} from "../types/date-time-config.type.js";

/** English date functions with one config's defaults already applied. */
export type NaturalLanguageInstanceType<Config extends DateTimeConfigType> = {
    findDatesInText(
        findDatesInTextArguments: WithConfigType<
            FindDatesInTextArgumentsType,
            Config
        >,
    ): ReturnType<typeof findDatesInText>;
    parseNaturalDate(
        parseNaturalDateArguments: WithConfigType<
            ParseNaturalDateArgumentsType,
            Config
        >,
    ): ReturnType<typeof parseNaturalDate>;
    parseNaturalDateRange(
        parseNaturalDateRangeArguments: WithConfigType<
            ParseNaturalDateRangeArgumentsType,
            Config
        >,
    ): ReturnType<typeof parseNaturalDateRange>;
};
