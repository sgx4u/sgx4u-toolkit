import { findDatesInText } from "./find-dates-in-text/find-dates-in-text.js";
import type { FindDatesInTextArgumentsType } from "./find-dates-in-text/find-dates-in-text.type.js";
import { parseNaturalDate } from "./parse-natural-date/parse-natural-date.js";
import type { ParseNaturalDateArgumentsType } from "./parse-natural-date/parse-natural-date.type.js";
import { parseNaturalDateRange } from "./parse-natural-date-range/parse-natural-date-range.js";
import type { ParseNaturalDateRangeArgumentsType } from "./parse-natural-date-range/parse-natural-date-range.js";
import type {
    DateTimeConfigType,
    WithConfigType,
} from "./types/date-time-config.type.js";
import {
    applyDateTimeConfig,
    freezeDateTimeConfig,
} from "./utils/config.util.js";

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

/**
 * Builds English date functions with the same config as `createDateTime`.
 *
 * @param config - Defaults for every call. Omit it to keep the built-in defaults.
 * @throws {@link TypeError} When a config field has the wrong type.
 * @throws {@link RangeError} When a zone, locale, weekday, or other setting is unusable.
 * @example
 * const english = createNaturalLanguage({ timeZone: "UTC" });
 * english.parseNaturalDate({ text: "tomorrow", now: "2026-11-26T12:00:00Z" });
 */
export function createNaturalLanguage<
    const Config extends DateTimeConfigType = DateTimeConfigType,
>(config?: Config): NaturalLanguageInstanceType<Config> {
    const frozen = freezeDateTimeConfig(config);
    return {
        findDatesInText(findDatesInTextArguments) {
            return findDatesInText(
                applyDateTimeConfig({
                    config: frozen,
                    callArguments: findDatesInTextArguments,
                }) as FindDatesInTextArgumentsType,
            );
        },
        parseNaturalDate(parseNaturalDateArguments) {
            return parseNaturalDate(
                applyDateTimeConfig({
                    config: frozen,
                    callArguments: parseNaturalDateArguments,
                }) as ParseNaturalDateArgumentsType,
            );
        },
        parseNaturalDateRange(parseNaturalDateRangeArguments) {
            return parseNaturalDateRange(
                applyDateTimeConfig({
                    config: frozen,
                    callArguments: parseNaturalDateRangeArguments,
                }) as ParseNaturalDateRangeArgumentsType,
            );
        },
    };
}
